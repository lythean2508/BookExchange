package com.uit.bookexchange.admin;

import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.*;

/** Tên bảng/cột chỉ lấy từ danh sách cố định, không ghép identifier do client cung cấp. */
@Service
public class AdminCatalogService {
    private record Field(String key,String column,int max,boolean required) {}
    private enum Resource {
        UNIVERSITIES("UNIVERSITIES","university_id","universityId",List.of(new Field("universityName","university_name",150,true),new Field("address","address",255,false))),
        CAMPUSES("CAMPUSES","campus_id","campusId",List.of(new Field("universityId","university_id",0,true),new Field("campusName","campus_name",150,true),new Field("address","address",255,true))),
        SUBJECTS("SUBJECTS","subject_id","subjectId",List.of(new Field("universityId","university_id",0,true),new Field("subjectCode","subject_code",30,true),new Field("subjectName","subject_name",150,true))),
        CATEGORIES("CATEGORIES","category_id","categoryId",List.of(new Field("categoryName","category_name",100,true),new Field("parentId","parent_id",0,false)));
        final String table,id,key;final List<Field> fields;
        Resource(String table,String id,String key,List<Field> fields){this.table=table;this.id=id;this.key=key;this.fields=fields;}
        String select(){return "SELECT "+id+" AS \""+key+"\","+String.join(",",fields.stream().map(f->f.column()+" AS \""+f.key()+"\"").toList())+" FROM "+table;}
    }
    private final JdbcTemplate db;private final AdminAuditService audit;
    public AdminCatalogService(JdbcTemplate db,AdminAuditService audit){this.db=db;this.audit=audit;}
    private Resource resource(String value){
        try{return Resource.valueOf(value.toUpperCase(Locale.ROOT));}
        catch(IllegalArgumentException e){throw new ApiException(HttpStatus.NOT_FOUND,"Danh mục không tồn tại.");}
    }
    @Transactional(readOnly=true)
    public Object list(String resource,Long universityId,int page,int size){
        var r=resource(resource);SqlSupport.page(page,size);
        String where=universityId!=null&&(r==Resource.CAMPUSES||r==Resource.SUBJECTS)?" WHERE university_id=?":"";
        var args=new ArrayList<Object>();if(!where.isEmpty())args.add(universityId);
        long total=db.queryForObject("SELECT COUNT(*) FROM "+r.table+where,Long.class,args.toArray());
        args.add(size);args.add((long)page*size);
        return Map.of("content",db.queryForList(r.select()+where+" ORDER BY "+r.id+" LIMIT ? OFFSET ?",args.toArray()),
            "page",page,"size",size,"totalElements",total,"totalPages",(total+size-1)/size);
    }
    @Transactional(readOnly=true)
    public Map<String,Object> detail(String resource,long id){return detail(resource(resource),id);}
    private Map<String,Object> detail(Resource r,long id){
        var rows=db.queryForList(r.select()+" WHERE "+r.id+"=?",id);
        if(rows.isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy mục danh mục.");
        return rows.getFirst();
    }
    private LinkedHashMap<String,Object> values(Resource r,Map<String,Object> input){
        if(input==null)throw ApiException.bad("Thiếu dữ liệu danh mục.");
        var allowed=r.fields.stream().map(Field::key).toList();
        if(!allowed.containsAll(input.keySet()))throw ApiException.bad("Trường dữ liệu không thuộc danh mục đã chọn.");
        var values=new LinkedHashMap<String,Object>();
        for(var field:r.fields){
            Object value=input.get(field.key());
            if(value!=null&&field.max()>0){
                if(!(value instanceof String))throw ApiException.bad(field.key()+" phải là chuỗi.");
                value=InputText.clean((String)value);
                if(((String)value).length()>field.max())throw ApiException.bad(field.key()+" tối đa "+field.max()+" ký tự.");
                if(((String)value).isBlank())value=null;
            }else if(value!=null){
                try{
                    if(!(value instanceof Number))throw new IllegalArgumentException();
                    value=new BigDecimal(value.toString()).longValueExact();
                    if((long)value<=0)throw new IllegalArgumentException();
                }catch(IllegalArgumentException|ArithmeticException e){throw ApiException.bad(field.key()+" phải là số nguyên dương.");}
            }
            if(value==null&&field.required())throw ApiException.bad("Cần nhập "+field.key()+".");
            values.put(field.column(),value);
        }
        if(r==Resource.SUBJECTS)values.put("subject_code",((String)values.get("subject_code")).toUpperCase(Locale.ROOT));
        return values;
    }
    private void validate(Resource r,Long id,Map<String,Object> values){
        if(r==Resource.CAMPUSES||r==Resource.SUBJECTS){
            long school=(long)values.get("university_id");
            if(db.queryForObject("SELECT COUNT(*) FROM UNIVERSITIES WHERE university_id=?",Long.class,school)!=1)throw ApiException.bad("Trường học không tồn tại.");
            if(id!=null){
                var previous=detail(r,id);
                if(((Number)previous.get("universityId")).longValue()!=school){
                    throw new ApiException(HttpStatus.CONFLICT,"Không chuyển một cơ sở/môn học sang trường khác. Hãy tạo mục mới.");
                }
            }
        }
        if(r==Resource.CATEGORIES){
            Long parent=(Long)values.get("parent_id");var visited=new HashSet<Long>();
            while(parent!=null){
                if(Objects.equals(parent,id)||!visited.add(parent))throw ApiException.bad("Danh mục cha tạo thành vòng lặp.");
                var row=detail(Resource.CATEGORIES,parent);
                Object next=row.get("parentId");parent=next==null?null:((Number)next).longValue();
                if(visited.size()>64)throw ApiException.bad("Cây danh mục không quá 64 cấp.");
            }
        }
        String name=switch(r){case UNIVERSITIES->"university_name";case CAMPUSES->"campus_name";case SUBJECTS->"subject_code";case CATEGORIES->"category_name";};
        var args=new ArrayList<Object>();String where=" WHERE LOWER("+name+")=LOWER(?)";args.add(values.get(name));
        if(r==Resource.CAMPUSES||r==Resource.SUBJECTS){where+=" AND university_id=?";args.add(values.get("university_id"));}
        if(r==Resource.CATEGORIES){if(values.get("parent_id")==null)where+=" AND parent_id IS NULL";else{where+=" AND parent_id=?";args.add(values.get("parent_id"));}}
        if(id!=null){where+=" AND "+r.id+"<>?";args.add(id);}
        if(db.queryForObject("SELECT COUNT(*) FROM "+r.table+where,Long.class,args.toArray())>0)throw new ApiException(HttpStatus.CONFLICT,"Tên/mã đã tồn tại trong danh mục.");
    }
    @Transactional
    public Map<String,Object> save(String resource,Long id,long actor,Map<String,Object> input){
        var r=resource(resource);
        db.queryForObject("SELECT lock_name FROM ADMIN_LOCKS WHERE lock_name='CATALOG' FOR UPDATE",String.class);
        if(id!=null)detail(r,id);
        var values=values(r,input);validate(r,id,values);
        if(id==null){
            id=SqlSupport.insert(db,r.id,"INSERT INTO "+r.table+"("+String.join(",",values.keySet())+") VALUES("+String.join(",",Collections.nCopies(values.size(),"?"))+")",values.values().toArray());
            audit.record(actor,"CATALOG_CREATED",r.table,id,"Tạo mục danh mục.");
        }else{
            var args=new ArrayList<>(values.values());args.add(id);
            db.update("UPDATE "+r.table+" SET "+String.join(",",values.keySet().stream().map(k->k+"=?").toList())+" WHERE "+r.id+"=?",args.toArray());
            audit.record(actor,"CATALOG_UPDATED",r.table,id,"Cập nhật mục danh mục.");
        }
        return detail(r,id);
    }
    @Transactional
    public void delete(String resource,long id,long actor){
        var r=resource(resource);db.queryForObject("SELECT lock_name FROM ADMIN_LOCKS WHERE lock_name='CATALOG' FOR UPDATE",String.class);
        detail(r,id);
        String references=switch(r){
            case UNIVERSITIES -> "SELECT (SELECT COUNT(*) FROM USERS WHERE university_id=?)+(SELECT COUNT(*) FROM CAMPUSES WHERE university_id=?)+(SELECT COUNT(*) FROM SUBJECTS WHERE university_id=?)";
            case CAMPUSES -> "SELECT (SELECT COUNT(*) FROM USERS WHERE campus_id=?)+(SELECT COUNT(*) FROM ITEMS WHERE campus_id=?)";
            case SUBJECTS -> "SELECT COUNT(*) FROM ITEMS WHERE subject_id=?";
            case CATEGORIES -> "SELECT (SELECT COUNT(*) FROM ITEMS WHERE category_id=?)+(SELECT COUNT(*) FROM CATEGORIES WHERE parent_id=?)";
        };
        Object[] args=r==Resource.UNIVERSITIES?new Object[]{id,id,id}:r==Resource.SUBJECTS?new Object[]{id}:new Object[]{id,id};
        if(db.queryForObject(references,Long.class,args)>0)throw new ApiException(HttpStatus.CONFLICT,"Mục đang được sử dụng; không thể xóa lịch sử liên quan.");
        db.update("DELETE FROM "+r.table+" WHERE "+r.id+"=?",id);
        audit.record(actor,"CATALOG_DELETED",r.table,id,"Xóa mục chưa được sử dụng.");
    }
}
