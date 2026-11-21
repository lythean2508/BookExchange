package com.uit.bookexchange.api;

import java.text.Normalizer;

/** Canonical plain text at API boundaries. Passwords are handled separately. */
public final class InputText {
    private InputText() {}

    public static String clean(String value) {
        if (value == null) return null;
        if (value.codePoints().anyMatch(character ->
            (Character.isISOControl(character) && character != '\n' && character != '\r' && character != '\t')
                || Character.getType(character) == Character.SURROGATE))
            throw ApiException.bad("Văn bản chứa ký tự điều khiển hoặc Unicode không hợp lệ.");
        return Normalizer.normalize(value.strip(), Normalizer.Form.NFC);
    }
}
