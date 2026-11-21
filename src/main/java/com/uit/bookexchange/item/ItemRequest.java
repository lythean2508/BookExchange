package com.uit.bookexchange.item;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;
import com.uit.bookexchange.api.ApiException;

public record ItemRequest(
    @NotBlank @Size(max=200) String title,
    @NotBlank @Size(max=10000) String description,
    @Positive long categoryId, @Positive Long subjectId, @Positive long campusId,
    @NotNull TradeType tradeType,
    @Digits(integer=12,fraction=0) @DecimalMin("0") BigDecimal price,
    @Size(max=500) String desiredExchange,
    @NotNull @Min(0) @Max(100) Integer itemCondition,
    @Size(max=1000) String conditionNote) {
    public ItemRequest {
        title = com.uit.bookexchange.api.InputText.clean(title);
        description = com.uit.bookexchange.api.InputText.clean(description);
        desiredExchange = com.uit.bookexchange.api.InputText.clean(desiredExchange);
        conditionNote = com.uit.bookexchange.api.InputText.clean(conditionNote);
    }
    public enum TradeType { GIVEAWAY, EXCHANGE, SALE }
    public void validatePrice() {
        if (tradeType == null || switch (tradeType) {
            case GIVEAWAY -> price == null || price.signum() != 0;
            case EXCHANGE -> price != null;
            case SALE -> price == null || price.signum() <= 0;
        }) throw ApiException.bad("GIVEAWAY: giá 0; EXCHANGE: giá null; SALE: giá lớn hơn 0.");
    }
}
