package com.uit.bookexchange.exchange;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import jakarta.validation.constraints.*;

public class ExchangeDtos {
    public record Create(@Positive Long offeredItemId,
        @DecimalMin("0") @Digits(integer=12,fraction=0) BigDecimal compensationAmount,
        @Size(max=255) String meetingLocation,@Future OffsetDateTime meetingTime,@Size(max=1000) String note) {
        public Create {
            meetingLocation = com.uit.bookexchange.api.InputText.clean(meetingLocation);
            note = com.uit.bookexchange.api.InputText.clean(note);
        }
    }
    public record Decision(@NotNull Boolean accept) {}
    public enum Direction { ALL,SENT,RECEIVED }
    public enum Status { PENDING,ACCEPTED,SENDER_CONFIRMED,RECEIVER_CONFIRMED,REJECTED,CANCELLED,COMPLETED }
}
