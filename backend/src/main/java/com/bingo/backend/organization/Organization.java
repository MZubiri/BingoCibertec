package com.bingo.backend.organization;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "organizations")
public class Organization {
    @Id
    @Column(length = 50)
    private String code;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "range_start", nullable = false)
    private int rangeStart;

    @Column(name = "range_end", nullable = false)
    private int rangeEnd;

    @Column(nullable = false)
    private boolean active = true;
}
