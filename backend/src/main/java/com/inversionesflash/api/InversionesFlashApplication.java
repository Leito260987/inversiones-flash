package com.inversionesflash.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class InversionesFlashApplication {

    public static void main(String[] args) {
        SpringApplication.run(InversionesFlashApplication.class, args);
    }
}
