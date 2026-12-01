package com.uit.bookexchange.api;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.*;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import com.uit.bookexchange.chat.ChatService;
import com.uit.bookexchange.item.ItemService;
import com.uit.bookexchange.exchange.ExchangeService;
import com.uit.bookexchange.exchange.ExchangeDtos;

class QueryBudgetTests {
    @Test void fiftyExchangeRequestsUseTwoQueriesAndKeepNullableOfferedItem() {
        var row=Map.<String,Object>of("request_id",1L,"target_item_id",2L,"target_owner_id",1L,
            "target_title","Book","target_trade_type","EXCHANGE","target_status","COMPLETED");
        var db=mock(JdbcTemplate.class,invocation->switch(invocation.getMethod().getName()) {
            case "queryForObject" -> 50L;
            case "queryForList" -> Collections.nCopies(50,row);
            default -> null;
        });
        var response=new ExchangeService(db,null,null,null).list(1,ExchangeDtos.Direction.ALL,null,0,50);
        var request=(Map<?,?>)((List<?>)response.get("content")).getFirst();
        assertEquals(2L,((Map<?,?>)request.get("targetItem")).get("itemId"));
        assertNull(request.get("offeredItem"));
        assertEquals(Set.of("userId","fullName","trustScore","schoolShort"),((Map<?,?>)request.get("sender")).keySet());
        assertEquals(Set.of("userId","fullName","trustScore","schoolShort"),((Map<?,?>)request.get("receiver")).keySet());
        assertEquals(2,mockingDetails(db).getInvocations().size());
    }
    @Test void fiftyItemsUseThreeQueriesAndKeepOwnerFieldsPrivate() {
        var rows=IntStream.rangeClosed(1,50).mapToObj(id->Map.<String,Object>of(
            "item_id",(long)id,"user_id",1L,"status","AVAILABLE","rejection_reason","internal" )).toList();
        var db=mock(JdbcTemplate.class,invocation->switch(invocation.getMethod().getName()) {
            case "queryForObject" -> 50L;
            case "queryForList" -> rows;
            default -> null;
        });
        var service=new ItemService(db,null,null,new DatabaseDialect("jdbc:postgresql://test"));
        var response=service.search(null,null,null,null,null,null,null,null,null,0,50,"newest",null,null);
        var content=(List<?>)response.get("content");
        assertEquals(50,content.size());
        assertEquals(3,mockingDetails(db).getInvocations().size());
        assertFalse(((Map<?,?>)content.getFirst()).containsKey("rejectionReason"));
        assertTrue(((Map<?,?>)content.getFirst()).containsKey("images"));
        clearInvocations(db);
        var queue=(Map<?,?>)service.moderationQueue(2,0,50);
        var queuedItem=(Map<?,?>)((List<?>)queue.get("content")).getFirst();
        assertEquals("internal",queuedItem.get("rejectionReason"));
        assertEquals(3,mockingDetails(db).getInvocations().size());
    }

    @Test void fiftyMessagesUseTwoQueriesAndRetainCursorLookahead() {
        var rows=IntStream.rangeClosed(1,51).mapToObj(id->Map.<String,Object>of("messageId",(long)id)).toList();
        var db=mock(JdbcTemplate.class,invocation->switch(invocation.getMethod().getName()) {
            case "queryForList" -> List.of(Map.of("user_one_id",1L,"user_two_id",2L));
            case "query" -> rows;
            default -> null;
        });
        var response=new ChatService(db,null,null,null).messages(1,1,0,50);
        assertEquals(50,((List<?>)response.get("content")).size());
        assertEquals(true,response.get("hasMore"));
        assertEquals(50L,response.get("nextAfterId"));
        assertEquals(2,mockingDetails(db).getInvocations().size());
    }

    @Test void inboxUsesTwoQueriesAndSupportsMissingAvatar() {
        var row=new HashMap<String,Object>();
        row.putAll(Map.of("conversation_id",1L,"item_id",1L,"user_one_id",1L,"user_two_id",2L,
            "other_user_id",2L,"other_full_name","Partner","item_title","Book","item_status","AVAILABLE","unread_count",2L));
        var db=mock(JdbcTemplate.class,invocation->switch(invocation.getMethod().getName()) {
            case "queryForObject" -> 50L;
            case "queryForList" -> Collections.nCopies(50,row);
            default -> null;
        });
        var response=new ChatService(db,null,null,null).list(1,0,50);
        var conversation=(Map<?,?>)((List<?>)response.get("content")).getFirst();
        assertEquals(2L,conversation.get("unreadCount"));
        assertNull(((Map<?,?>)conversation.get("otherUser")).get("avatar"));
        assertEquals(2,mockingDetails(db).getInvocations().size());
    }
}
