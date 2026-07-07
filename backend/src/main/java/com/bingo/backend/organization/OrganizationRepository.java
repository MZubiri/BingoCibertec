package com.bingo.backend.organization;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface OrganizationRepository extends JpaRepository<Organization, String> {
    List<Organization> findByActiveTrue();

    @Query("""
            select o from Organization o
            where o.code <> 'ADMIN'
              and ((o.rangeStart <= :end and o.rangeEnd >= :start))
            """)
    List<Organization> findOverlappingRanges(@Param("start") int start, @Param("end") int end);

    @Query("""
            select o from Organization o
            where o.code <> 'ADMIN'
              and :serial between o.rangeStart and o.rangeEnd
            """)
    java.util.Optional<Organization> findBySerialInRange(@Param("serial") int serial);
}
