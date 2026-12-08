package com.example.demo;

import com.example.demo.entity.LibraryAccount;
import com.example.demo.entity.LibraryBook;
import com.example.demo.repository.LibraryAccountRepository;
import com.example.demo.repository.LibraryBookRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final LibraryAccountRepository libraryAccountRepository;
    private final LibraryBookRepository libraryBookRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(LibraryAccountRepository libraryAccountRepository,
                       LibraryBookRepository libraryBookRepository,
                       PasswordEncoder passwordEncoder) {
        this.libraryAccountRepository = libraryAccountRepository;
        this.libraryBookRepository = libraryBookRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (libraryAccountRepository.count() == 0) {
            LibraryAccount admin = new LibraryAccount();
            admin.setFullName("Chief Librarian");
            admin.setEmail("admin@booknest.com");
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setRole(LibraryAccount.Role.CHIEF_LIBRARIAN);
            admin.setActive(true);
            libraryAccountRepository.save(admin);

            LibraryAccount staff = new LibraryAccount();
            staff.setFullName("Library Staff");
            staff.setEmail("staff@booknest.com");
            staff.setPasswordHash(passwordEncoder.encode("Staff@123"));
            staff.setRole(LibraryAccount.Role.LIBRARIAN_STAFF);
            staff.setActive(true);
            libraryAccountRepository.save(staff);

            LibraryAccount patron = new LibraryAccount();
            patron.setFullName("Demo Patron");
            patron.setEmail("patron@booknest.com");
            patron.setPasswordHash(passwordEncoder.encode("Patron@123"));
            patron.setRole(LibraryAccount.Role.LIBRARY_PATRON);
            patron.setActive(true);
            libraryAccountRepository.save(patron);
        }

        if (libraryBookRepository.count() == 0) {
            LibraryBook book1 = new LibraryBook();
            book1.setIsbn("978-0134685991");
            book1.setTitle("Effective Java (3rd Edition)");
            book1.setAuthor("Joshua Bloch");
            book1.setCategory("Computer Science");
            book1.setTotalCopies(5);
            book1.setAvailableCopies(4);
            book1.setShelfLocation("A1-12");
            libraryBookRepository.save(book1);

            LibraryBook book2 = new LibraryBook();
            book2.setIsbn("978-0132350884");
            book2.setTitle("Clean Code");
            book2.setAuthor("Robert C. Martin");
            book2.setCategory("Computer Science");
            book2.setTotalCopies(3);
            book2.setAvailableCopies(3);
            book2.setShelfLocation("A1-13");
            libraryBookRepository.save(book2);
        }
    }
}
