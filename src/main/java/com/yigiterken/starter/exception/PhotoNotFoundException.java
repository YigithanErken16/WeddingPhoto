package com.yigiterken.starter.exception;

public class PhotoNotFoundException extends RuntimeException {

    public PhotoNotFoundException(Long id) {
        super("Fotoğraf bulunamadı: " + id);
    }
}
