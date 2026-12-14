package com.dolphin.usuarios.web;

import com.dolphin.usuarios.web.Dtos.Mensaje;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ErroresControlador {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Mensaje datosNoValidos(MethodArgumentNotValidException e) {
        return new Mensaje(e.getBindingResult().getAllErrors().get(0).getDefaultMessage());
    }
}
