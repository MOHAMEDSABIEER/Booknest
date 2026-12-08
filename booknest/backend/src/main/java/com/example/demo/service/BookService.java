package com.example.demo.service;

import com.example.demo.dto.BookRequestDto;
import com.example.demo.dto.BookResponseDto;
import com.example.demo.entity.LibraryBook;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.LibraryBookRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    private final LibraryBookRepository libraryBookRepository;

    public BookService(LibraryBookRepository libraryBookRepository) {
        this.libraryBookRepository = libraryBookRepository;
    }

    public Page<BookResponseDto> searchBooks(String query, String category, Pageable pageable) {
        Page<LibraryBook> books = libraryBookRepository.searchBooks(query, category, pageable);
        return books.map(this::toResponseDto);
    }

    public BookResponseDto getBookById(Long id) {
        LibraryBook book = libraryBookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));
        return toResponseDto(book);
    }

    @Transactional
    public BookResponseDto addNewBook(BookRequestDto dto) {
        if (dto.getIsbn() != null && libraryBookRepository.existsByIsbn(dto.getIsbn())) {
            throw new BusinessValidationException("A volume with this ISBN already exists in the catalog.");
        }

        LibraryBook book = new LibraryBook();
        book.setIsbn(dto.getIsbn());
        book.setTitle(dto.getTitle());
        book.setAuthor(dto.getAuthor());
        book.setCategory(dto.getCategory());
        book.setTotalCopies(dto.getTotalCopies());
        book.setAvailableCopies(dto.getTotalCopies());
        book.setShelfLocation(dto.getShelfLocation());

        LibraryBook saved = libraryBookRepository.save(book);
        return toResponseDto(saved);
    }

    @Transactional
    public BookResponseDto updateBook(Long id, BookRequestDto dto) {
        LibraryBook book = libraryBookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        int delta = dto.getTotalCopies() - book.getTotalCopies();

        book.setTitle(dto.getTitle());
        book.setAuthor(dto.getAuthor());
        book.setCategory(dto.getCategory());
        book.setTotalCopies(dto.getTotalCopies());
        book.setAvailableCopies(Math.max(0, book.getAvailableCopies() + delta));
        if (dto.getShelfLocation() != null) {
            book.setShelfLocation(dto.getShelfLocation());
        }

        LibraryBook saved = libraryBookRepository.save(book);
        return toResponseDto(saved);
    }

    @Transactional
    public String deleteBook(Long id) {
        LibraryBook book = libraryBookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));
        libraryBookRepository.delete(book);
        return "LibraryBook deleted successfully.";
    }

    private BookResponseDto toResponseDto(LibraryBook book) {
        BookResponseDto dto = new BookResponseDto();
        dto.setId(book.getId());
        dto.setIsbn(book.getIsbn());
        dto.setTitle(book.getTitle());
        dto.setAuthor(book.getAuthor());
        dto.setCategory(book.getCategory());
        dto.setTotalCopies(book.getTotalCopies());
        dto.setAvailableCopies(book.getAvailableCopies());
        dto.setShelfLocation(book.getShelfLocation());
        return dto;
    }
}
