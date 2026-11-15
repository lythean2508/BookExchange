package com.uit.bookexchange.item;

import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

/** Danh mục chỉ đọc phục vụ form; quản trị danh mục thuộc phần frontend/catalog. */
@RestController
public class ItemCatalogController {
    private final JdbcTemplate db;
    public ItemCatalogController(JdbcTemplate db) { this.db=db; }
    @GetMapping("/api/v1/item-catalog")
    public Object catalog() {
        return Map.of("universities",db.queryForList("SELECT university_id AS \"universityId\",university_name AS \"universityName\" FROM UNIVERSITIES ORDER BY university_id"),
            "campuses",db.queryForList("SELECT campus_id AS \"campusId\",university_id AS \"universityId\",campus_name AS \"campusName\" FROM CAMPUSES ORDER BY campus_id"),
            "categories",db.queryForList("SELECT category_id AS \"categoryId\",category_name AS \"categoryName\",parent_id AS \"parentId\" FROM CATEGORIES ORDER BY category_id"),
            "subjects",db.queryForList("SELECT subject_id AS \"subjectId\",university_id AS \"universityId\",subject_code AS \"subjectCode\",subject_name AS \"subjectName\" FROM SUBJECTS ORDER BY subject_id"));
    }
}
