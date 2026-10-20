package com.uit.bookexchange.api;

import java.util.function.Supplier;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/** Retry only transactions rolled back by a DB lock failure, never external mail/file operations. */
@Component
public class WriteTransactions {
    private final TransactionTemplate tx;
    public WriteTransactions(PlatformTransactionManager manager) { tx=new TransactionTemplate(manager); }
    public <T> T run(Supplier<T> work) {
        for(int attempt=0;;attempt++) {
            try { return tx.execute(status -> work.get()); }
            catch(PessimisticLockingFailureException e) {
                if(attempt==2) throw new ApiException(HttpStatus.CONFLICT,"Giao dịch đang được xử lý đồng thời. Vui lòng thử lại.");
            }
        }
    }
}
