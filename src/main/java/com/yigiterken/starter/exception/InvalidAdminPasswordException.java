package com.yigiterken.starter.exception;

public class InvalidAdminPasswordException extends RuntimeException {

    public InvalidAdminPasswordException() {
        super("Hatalı şifre!");
    }
}
