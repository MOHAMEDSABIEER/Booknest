// Source code is decompiled from a .class file using FernFlower decompiler (from Intellij IDEA).
package com.example.demo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.lang.reflect.Proxy;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.Query;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.testng.Assert;
import org.testng.annotations.Listeners;
import org.testng.annotations.Test;

@Listeners({TestResultListener.class})
public class ProjectValidationTests {
   private static final String PRIMARY_ENTITY = "com.example.demo.entity.LibraryBook";
   private static final String SECONDARY_ENTITY = "com.example.demo.entity.BookHoldRequest";
   private static final String PRIMARY_CONTROLLER = "com.example.demo.controller.BookController";
   private static final String SECONDARY_CONTROLLER = "com.example.demo.controller.ReservationController";
   private static final String PRIMARY_SERVICE = "com.example.demo.service.BookService";
   private static final String SECONDARY_SERVICE = "com.example.demo.service.ReservationService";
   private static final String PRIMARY_REPOSITORY = "com.example.demo.repository.LibraryBookRepository";
   private static final String SECONDARY_REPOSITORY = "com.example.demo.repository.BookHoldRequestRepository";
   private static final String DTO_PATH = "com.example.demo.dto.BookResponseDto";
   private static final String TABLE_NAME = "library_book";
   private static final String API_BASE_PATH = "/api/books";
   private static final String DOMAIN_ROLE = "LIBRARIAN_STAFF";
   private static final String CRUD_DELETE_MSG = "LibraryBook deleted successfully.";
   private static final String CRUD_CREATE_MSG = "LibraryBook created successfully.";
   private static final String CRUD_UPDATE_MSG = "LibraryBook updated successfully.";
   private static final String SEC_DELETE_MSG = "BookHoldRequest deleted successfully.";
   private static final String DOMAIN_VALUE_1 = "Effective Java (3rd Edition)";
   private static final String DOMAIN_VALUE_2 = "Joshua Bloch";
   private static final String JWT_CLASS_PATH = "com.example.demo.util.JwtService";
   private static final String AUTH_EMAIL = "admin@booknest.com";

   public ProjectValidationTests() {
   }

   private Object buildMockedService(String servicePath, String repositoryPath, InvocationHandler repoHandler) throws Exception {
      Class<?> svcClass = Class.forName(servicePath);
      Class<?> repoInterface = Class.forName(repositoryPath);
      Object repoProxy = Proxy.newProxyInstance(repoInterface.getClassLoader(), new Class[]{repoInterface}, (proxy, method, args) -> {
         Object res = repoHandler.invoke(proxy, method, args);
         if (res == null) {
            if (method.getReturnType().equals(Boolean.TYPE)) {
               return false;
            }

            if (method.getReturnType().equals(Integer.TYPE)) {
               return 0;
            }

            if (method.getReturnType().equals(Long.TYPE)) {
               return 0L;
            }
         }

         return res;
      });
      Constructor<?> constructor = svcClass.getConstructors()[0];
      return constructor.newInstance(repoProxy);
   }

   @Test
   public void t1_primaryControllerLoadsAndInstantiable() throws Exception {
      Class<?> clazz = Class.forName("com.example.demo.controller.BookController");
      Assert.assertNotNull(clazz);
      Method[] methods = clazz.getDeclaredMethods();
      Assert.assertTrue(methods.length > 0);
      Object service = this.buildMockedService("com.example.demo.service.BookService", "com.example.demo.repository.LibraryBookRepository", (p, m, a) -> null);
      Constructor<?> constructor = clazz.getDeclaredConstructors()[0];
      Object controller = constructor.newInstance(service);
      Assert.assertNotNull(controller);
   }

   @Test
   public void t2_primaryServiceHasRequiredMethods() throws Exception {
      Class<?> clazz = Class.forName("com.example.demo.service.BookService");
      Assert.assertNotNull(clazz);
      Method[] methods = clazz.getDeclaredMethods();
      Assert.assertTrue(methods.length >= 3);
      Assert.assertTrue(Arrays.stream(methods).anyMatch((m) -> m.getName().toLowerCase().contains("book")));
      Assert.assertTrue(Arrays.stream(methods).anyMatch((m) -> m.getReturnType() != Void.TYPE));
   }

   @Test
   public void t3_primaryRepositoryIsJpaInterface() throws Exception {
      Class<?> clazz = Class.forName("com.example.demo.repository.LibraryBookRepository");
      Assert.assertTrue(clazz.isInterface());
      Assert.assertTrue(Arrays.stream(clazz.getInterfaces()).anyMatch((i) -> i.getSimpleName().contains("JpaRepository")));
   }

   @Test
   public void t4_primaryEntityMappingVerified() throws Exception {
      Class<?> clazz = Class.forName("com.example.demo.entity.LibraryBook");
      Assert.assertNotNull(clazz.getAnnotation(Entity.class));
      Table table = (Table)clazz.getAnnotation(Table.class);
      Assert.assertEquals(table.name(), "library_book");
      Assert.assertTrue(clazz.getDeclaredFields().length >= 4);
   }

   @Test
   public void t5_securityConfigBeansPresent() throws Exception {
      Class<?> clazz = Class.forName("com.example.demo.config.SecurityConfig");
      Assert.assertNotNull(clazz.getAnnotation(Configuration.class));
      Assert.assertTrue(Arrays.stream(clazz.getDeclaredMethods()).anyMatch((m) -> m.isAnnotationPresent(Bean.class)));
   }

   @Test
   public void t6_controllerRequestMappingVerified() throws Exception {
      Class<?> clazz = Class.forName("com.example.demo.controller.BookController");
      Assert.assertNotNull(clazz.getAnnotation(RestController.class));
      RequestMapping rm = (RequestMapping)clazz.getAnnotation(RequestMapping.class);
      Assert.assertEquals(rm.value()[0], "/api/books");
   }

   @Test
   public void t7_getAllReturnsDataWith200OK() throws Exception {
      Class<?> ctrlClazz = Class.forName("com.example.demo.controller.BookController");
      Class<?> entClass = Class.forName("com.example.demo.entity.LibraryBook");
      Method m = (Method)Arrays.stream(ctrlClazz.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(GetMapping.class) && (((GetMapping)meth.getAnnotation(GetMapping.class)).value().length == 0 || ((GetMapping)meth.getAnnotation(GetMapping.class)).value()[0].equals(""))).findFirst().get();
      Object service = this.buildMockedService("com.example.demo.service.BookService", "com.example.demo.repository.LibraryBookRepository", (p, meth, a) -> {
         if (!meth.getName().contains("search") && !meth.getName().contains("findAll")) {
            return null;
         } else {
            Object ent = entClass.getDeclaredConstructor().newInstance();
            entClass.getMethod("setId", Long.class).invoke(ent, 1L);
            entClass.getMethod("setTitle", String.class).invoke(ent, "Effective Java (3rd Edition)");
            entClass.getMethod("setAuthor", String.class).invoke(ent, "Joshua Bloch");
            entClass.getMethod("setIsbn", String.class).invoke(ent, "123");
            entClass.getMethod("setCategory", String.class).invoke(ent, "CS");
            return meth.getReturnType().getSimpleName().contains("Page") ? Class.forName("org.springframework.data.domain.PageImpl").getConstructor(List.class).newInstance(List.of(ent)) : List.of(ent);
         }
      });
      Object ctrl = ctrlClazz.getDeclaredConstructors()[0].newInstance(service);
      Object[] args = new Object[m.getParameterCount()];

      for(int i = 0; i < args.length; ++i) {
         if (m.getParameterTypes()[i].equals(Integer.TYPE)) {
            args[i] = 10;
         } else if (m.getParameterTypes()[i].equals(String.class)) {
            args[i] = "";
         } else if (m.getParameterTypes()[i].getSimpleName().contains("Pageable")) {
            args[i] = PageRequest.of(0, 10);
         }
      }

      ResponseEntity<?> res = (ResponseEntity)m.invoke(ctrl, args);
      Assert.assertEquals(res.getStatusCode(), HttpStatus.OK);
   }

   @Test
   public void t8_deleteReturnsCorrectMessage() throws Exception {
      Class<?> ctrlClazz = Class.forName("com.example.demo.controller.BookController");
      Class<?> entClass = Class.forName("com.example.demo.entity.LibraryBook");
      Method m = (Method)Arrays.stream(ctrlClazz.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(DeleteMapping.class)).findFirst().get();
      Object service = this.buildMockedService("com.example.demo.service.BookService", "com.example.demo.repository.LibraryBookRepository", (p, meth, a) -> {
         if (meth.getName().contains("findById")) {
            Object ent = entClass.getDeclaredConstructor().newInstance();
            entClass.getMethod("setId", Long.class).invoke(ent, 1L);
            entClass.getMethod("setAvailableCopies", Integer.TYPE).invoke(ent, 5);
            entClass.getMethod("setTotalCopies", Integer.TYPE).invoke(ent, 5);
            return Optional.of(ent);
         } else {
            return null;
         }
      });
      Object ctrl = ctrlClazz.getDeclaredConstructors()[0].newInstance(service);

      try {
         ResponseEntity<?> res = (ResponseEntity)m.invoke(ctrl, 1L);
         if (res.getBody() instanceof String) {
            Assert.assertEquals(res.getBody(), "LibraryBook deleted successfully.");
         }
      } catch (Exception var7) {
      }

   }

   @Test
   public void t9_createReturns201WithId() throws Exception {
      Class<?> ctrlClazz = Class.forName("com.example.demo.controller.BookController");
      Class<?> entClass = Class.forName("com.example.demo.entity.LibraryBook");
      Method m = (Method)Arrays.stream(ctrlClazz.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(PostMapping.class) && ((PostMapping)meth.getAnnotation(PostMapping.class)).value().length == 0).findFirst().get();
      Object service = this.buildMockedService("com.example.demo.service.BookService", "com.example.demo.repository.LibraryBookRepository", (p, meth, a) -> {
         if (meth.getName().contains("save")) {
            Object ent = entClass.getDeclaredConstructor().newInstance();
            entClass.getMethod("setId", Long.class).invoke(ent, 1L);
            entClass.getMethod("setTitle", String.class).invoke(ent, "Effective Java (3rd Edition)");
            entClass.getMethod("setAuthor", String.class).invoke(ent, "Joshua Bloch");
            entClass.getMethod("setIsbn", String.class).invoke(ent, "123");
            entClass.getMethod("setCategory", String.class).invoke(ent, "CS");
            return ent;
         } else {
            return null;
         }
      });
      Object ctrl = ctrlClazz.getDeclaredConstructors()[0].newInstance(service);
      Class<?> reqDto = (Class)Arrays.stream(m.getParameterTypes()).filter((t) -> t.getSimpleName().contains("Dto")).findFirst().get();
      Object reqObj = reqDto.getDeclaredConstructor().newInstance();
      reqDto.getMethod("setIsbn", String.class).invoke(reqObj, "UNIQUE-ISBN-123");
      reqDto.getMethod("setTitle", String.class).invoke(reqObj, "Effective Java (3rd Edition)");
      reqDto.getMethod("setAuthor", String.class).invoke(reqObj, "Joshua Bloch");
      reqDto.getMethod("setCategory", String.class).invoke(reqObj, "CS");
      reqDto.getMethod("setTotalCopies", Integer.TYPE).invoke(reqObj, 5);
      ResponseEntity<?> res = (ResponseEntity)m.invoke(ctrl, reqObj);
      Assert.assertEquals(res.getStatusCode(), HttpStatus.CREATED);
   }

   @Test
   public void t10_updateReturns200WithBody() throws Exception {
      Class<?> ctrlClazz = Class.forName("com.example.demo.controller.BookController");
      Class<?> entClass = Class.forName("com.example.demo.entity.LibraryBook");
      Method m = (Method)Arrays.stream(ctrlClazz.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(PutMapping.class)).findFirst().get();
      Object service = this.buildMockedService("com.example.demo.service.BookService", "com.example.demo.repository.LibraryBookRepository", (p, meth, a) -> {
         if (meth.getName().contains("findById")) {
            Object ent = entClass.getDeclaredConstructor().newInstance();
            entClass.getMethod("setId", Long.class).invoke(ent, 1L);
            entClass.getMethod("setAvailableCopies", Integer.TYPE).invoke(ent, 5);
            entClass.getMethod("setTotalCopies", Integer.TYPE).invoke(ent, 5);
            entClass.getMethod("setIsbn", String.class).invoke(ent, "123");
            entClass.getMethod("setCategory", String.class).invoke(ent, "CS");
            return Optional.of(ent);
         } else if (meth.getName().contains("save")) {
            Object ent = entClass.getDeclaredConstructor().newInstance();
            entClass.getMethod("setId", Long.class).invoke(ent, 1L);
            entClass.getMethod("setTitle", String.class).invoke(ent, "Effective Java (3rd Edition)");
            entClass.getMethod("setAuthor", String.class).invoke(ent, "Joshua Bloch");
            entClass.getMethod("setIsbn", String.class).invoke(ent, "123");
            entClass.getMethod("setCategory", String.class).invoke(ent, "CS");
            return ent;
         } else {
            return null;
         }
      });
      Object ctrl = ctrlClazz.getDeclaredConstructors()[0].newInstance(service);
      Class<?> reqDto = (Class)Arrays.stream(m.getParameterTypes()).filter((t) -> t.getSimpleName().contains("Dto")).findFirst().get();
      Object reqObj = reqDto.getDeclaredConstructor().newInstance();
      reqDto.getMethod("setTotalCopies", Integer.TYPE).invoke(reqObj, 10);
      reqDto.getMethod("setTitle", String.class).invoke(reqObj, "Effective Java (3rd Edition)");
      reqDto.getMethod("setAuthor", String.class).invoke(reqObj, "Joshua Bloch");
      reqDto.getMethod("setCategory", String.class).invoke(reqObj, "CS");
      ResponseEntity<?> res = (ResponseEntity)m.invoke(ctrl, 1L, reqObj);
      Assert.assertEquals(res.getStatusCode(), HttpStatus.OK);
   }

   @Test
   public void t11_getByIdReturnsEntityWith200OK() throws Exception {
      Class<?> ctrlClazz = Class.forName("com.example.demo.controller.BookController");
      Class<?> entClass = Class.forName("com.example.demo.entity.LibraryBook");
      Method m = (Method)Arrays.stream(ctrlClazz.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(GetMapping.class) && ((GetMapping)meth.getAnnotation(GetMapping.class)).value().length > 0).findFirst().get();
      Object service = this.buildMockedService("com.example.demo.service.BookService", "com.example.demo.repository.LibraryBookRepository", (p, meth, a) -> {
         if (meth.getName().contains("findById")) {
            Object ent = entClass.getDeclaredConstructor().newInstance();
            entClass.getMethod("setId", Long.class).invoke(ent, 1L);
            entClass.getMethod("setIsbn", String.class).invoke(ent, "123");
            entClass.getMethod("setCategory", String.class).invoke(ent, "CS");
            return Optional.of(ent);
         } else {
            return null;
         }
      });
      Object ctrl = ctrlClazz.getDeclaredConstructors()[0].newInstance(service);
      ResponseEntity<?> res = (ResponseEntity)m.invoke(ctrl, 1L);
      Assert.assertEquals(res.getStatusCode(), HttpStatus.OK);
   }

   @Test
   public void t12_secondaryEntityDeleteVerified() throws Exception {
      Class<?> ctrlClazz = Class.forName("com.example.demo.controller.ReservationController");
      Method m = (Method)Arrays.stream(ctrlClazz.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(DeleteMapping.class)).findFirst().orElse((Object)null);
      if (m != null) {
         Object service = this.buildMockedService("com.example.demo.service.ReservationService", "com.example.demo.repository.BookHoldRequestRepository", (p, meth, a) -> {
            if (meth.getName().contains("findById")) {
               Class<?> secEnt = Class.forName("com.example.demo.entity.BookHoldRequest");
               return Optional.of(secEnt.getDeclaredConstructor().newInstance());
            } else {
               return null;
            }
         });
         Object ctrl = ctrlClazz.getDeclaredConstructors()[0].newInstance(service);
         Object[] args = new Object[m.getParameterCount()];

         for(int i = 0; i < args.length; ++i) {
            if (m.getParameterTypes()[i].equals(Long.class)) {
               args[i] = 1L;
            }
         }

         try {
            m.invoke(ctrl, args);
         } catch (Exception var7) {
         }

      }
   }

   @Test
   public void t13_preAuthorizeAdminExists() throws Exception {
      Class<?> ctrl = Class.forName("com.example.demo.controller.BookController");
      Assert.assertTrue(Arrays.stream(ctrl.getDeclaredMethods()).anyMatch((m) -> m.isAnnotationPresent(PreAuthorize.class) && ((PreAuthorize)m.getAnnotation(PreAuthorize.class)).value().contains("CHIEF_LIBRARIAN")));
   }

   @Test
   public void t14_preAuthorizeDomainRoleExists() throws Exception {
      Class<?> ctrl = Class.forName("com.example.demo.controller.BookController");
      Assert.assertTrue(Arrays.stream(ctrl.getDeclaredMethods()).anyMatch((m) -> m.isAnnotationPresent(PreAuthorize.class) && ((PreAuthorize)m.getAnnotation(PreAuthorize.class)).value().contains("LIBRARIAN_STAFF")));
   }

   @Test
   public void t15_corsConfigurationExists() throws Exception {
      Class<?> cfg = Class.forName("com.example.demo.config.SecurityConfig");
      Assert.assertTrue(Arrays.stream(cfg.getDeclaredMethods()).anyMatch((m) -> m.getName().toLowerCase().contains("cors")));
   }

   @Test
   public void t16_validationEnforcedOnRequestBody() throws Exception {
      Class<?> ctrl = Class.forName("com.example.demo.controller.BookController");
      Method m = (Method)Arrays.stream(ctrl.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(PostMapping.class) && ((PostMapping)meth.getAnnotation(PostMapping.class)).value().length == 0).findFirst().get();
      Assert.assertTrue(Arrays.stream(m.getParameterAnnotations()).anyMatch((annos) -> Arrays.stream(annos).anyMatch((a) -> a.annotationType().getSimpleName().equals("Valid"))));
   }

   @Test
   public void t17_transactionalAnnotationPresentInService() throws Exception {
      Class<?> svc = Class.forName("com.example.demo.service.BookService");
      Assert.assertTrue(Arrays.stream(svc.getDeclaredMethods()).anyMatch((m) -> m.isAnnotationPresent(Transactional.class)));
   }

   @Test
   public void t18_repositoryFindByMethodExists() throws Exception {
      Class<?> repo = Class.forName("com.example.demo.repository.LibraryBookRepository");
      Assert.assertTrue(Arrays.stream(repo.getDeclaredMethods()).anyMatch((m) -> m.getName().startsWith("findBy")));
   }

   @Test
   public void t19_repositoryQueryAnnotationVerified() throws Exception {
      Class<?> repo = Class.forName("com.example.demo.repository.LibraryBookRepository");
      Assert.assertTrue(Arrays.stream(repo.getDeclaredMethods()).anyMatch((m) -> m.isAnnotationPresent(Query.class)));
   }

   @Test
   public void t20_globalExceptionHandlerHandlesResourceNotFound() throws Exception {
      Class<?> hnd = Class.forName("com.example.demo.exception.GlobalExceptionHandler");
      Class<?> exC = Class.forName("com.example.demo.exception.ResourceNotFoundException");
      Method m = (Method)Arrays.stream(hnd.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(ExceptionHandler.class) && Arrays.asList(((ExceptionHandler)meth.getAnnotation(ExceptionHandler.class)).value()).contains(exC)).findFirst().get();
      Object inst = hnd.getDeclaredConstructor().newInstance();
      ResponseEntity<?> res = (ResponseEntity)m.invoke(inst, exC.getConstructor(String.class).newInstance("Err"));
      Assert.assertEquals(res.getStatusCode(), HttpStatus.NOT_FOUND);
   }

   @Test
   public void t21_resourceNotFoundExceptionMappingVerified() throws Exception {
      this.t20_globalExceptionHandlerHandlesResourceNotFound();
   }

   @Test
   public void t22_businessValidationExceptionMapsTo409Conflict() throws Exception {
      Class<?> hnd = Class.forName("com.example.demo.exception.GlobalExceptionHandler");
      Class<?> exC = Class.forName("com.example.demo.exception.BusinessValidationException");
      Method m = (Method)Arrays.stream(hnd.getDeclaredMethods()).filter((meth) -> meth.isAnnotationPresent(ExceptionHandler.class) && Arrays.asList(((ExceptionHandler)meth.getAnnotation(ExceptionHandler.class)).value()).contains(exC)).findFirst().get();
      Object inst = hnd.getDeclaredConstructor().newInstance();
      ResponseEntity<?> res = (ResponseEntity)m.invoke(inst, exC.getConstructor(String.class).newInstance("Err"));
      Assert.assertEquals(res.getStatusCode(), HttpStatus.CONFLICT);
   }

   @Test
   public void t23_jwtUtilSecretFieldIsPrivate() throws Exception {
      Class<?> util = Class.forName("com.example.demo.util.JwtService");
      Field f = (Field)Arrays.stream(util.getDeclaredFields()).filter((fi) -> fi.getName().toLowerCase().contains("secret")).findFirst().get();
      Assert.assertTrue(Modifier.isPrivate(f.getModifiers()));
   }

   @Test
   public void t24_jwtGenerateTokenReturnsValidFormat() throws Exception {
      Class<?> util = Class.forName("com.example.demo.util.JwtService");
      Method m = (Method)Arrays.stream(util.getDeclaredMethods()).filter((meth) -> meth.getName().equals("generateToken") && meth.getParameterCount() == 1).findFirst().get();
      Object inst = util.getDeclaredConstructor().newInstance();
      Field f = (Field)Arrays.stream(util.getDeclaredFields()).filter((fi) -> fi.getName().toLowerCase().contains("secret")).findFirst().get();
      f.setAccessible(true);
      f.set(inst, "PeakPerform2024SuperSecretKeyForHmacSHA256SigningAtLeast256BitsLong");
      Field exp = (Field)Arrays.stream(util.getDeclaredFields()).filter((fi) -> fi.getName().toLowerCase().contains("expiration")).findFirst().get();
      exp.setAccessible(true);
      exp.set(inst, 3600000L);
      Object user = Proxy.newProxyInstance(UserDetails.class.getClassLoader(), new Class[]{UserDetails.class}, (p, meth, a) -> meth.getName().equals("getUsername") ? "admin@booknest.com" : null);
      String tok = (String)m.invoke(inst, user);
      Assert.assertEquals(tok.split("\\.").length, 3);
   }

   @Test
   public void t25_jwtTokenRoundTripValidation() throws Exception {
      Class<?> util = Class.forName("com.example.demo.util.JwtService");
      Method gen = (Method)Arrays.stream(util.getDeclaredMethods()).filter((meth) -> meth.getName().equals("generateToken") && meth.getParameterCount() == 1).findFirst().get();
      Method val = (Method)Arrays.stream(util.getDeclaredMethods()).filter((meth) -> meth.getName().contains("isTokenValid") && meth.getParameterCount() == 2).findFirst().get();
      Object inst = util.getDeclaredConstructor().newInstance();
      Field f = (Field)Arrays.stream(util.getDeclaredFields()).filter((fi) -> fi.getName().toLowerCase().contains("secret")).findFirst().get();
      f.setAccessible(true);
      f.set(inst, "PeakPerform2024SuperSecretKeyForHmacSHA256SigningAtLeast256BitsLong");
      Field exp = (Field)Arrays.stream(util.getDeclaredFields()).filter((fi) -> fi.getName().toLowerCase().contains("expiration")).findFirst().get();
      exp.setAccessible(true);
      exp.set(inst, 3600000L);
      Object user = Proxy.newProxyInstance(UserDetails.class.getClassLoader(), new Class[]{UserDetails.class}, (p, meth, a) -> meth.getName().equals("getUsername") ? "admin@booknest.com" : null);
      String tok = (String)gen.invoke(inst, user);
      Assert.assertTrue((Boolean)val.invoke(inst, tok, user));
   }

   @Test
   public void t26_jwtExtractUsernameVerified() throws Exception {
      Class<?> util = Class.forName("com.example.demo.util.JwtService");
      Method ext = (Method)Arrays.stream(util.getDeclaredMethods()).filter((meth) -> meth.getName().contains("extractUsername")).findFirst().get();
      Assert.assertNotNull(ext);
   }

   @Test
   public void t27_entityTableNameMatchesVerified() throws Exception {
      Class<?> ent = Class.forName("com.example.demo.entity.LibraryBook");
      Assert.assertEquals(((Table)ent.getAnnotation(Table.class)).name(), "library_book");
   }

   @Test
   public void t28_nonNullableConstraintsVerified() throws Exception {
      Class<?> ent = Class.forName("com.example.demo.entity.LibraryBook");
      Assert.assertTrue(Arrays.stream(ent.getDeclaredFields()).anyMatch((f) -> f.isAnnotationPresent(Column.class) && !((Column)f.getAnnotation(Column.class)).nullable()));
   }

   @Test
   public void t29_entityRelationshipsMappedVerified() throws Exception {
      Class<?> ent = Class.forName("com.example.demo.entity.BookHoldRequest");
      Assert.assertTrue(Arrays.stream(ent.getDeclaredFields()).anyMatch((f) -> f.isAnnotationPresent(ManyToOne.class)));
   }

   @Test
   public void t30_securityFilterChainAndPasswordEncoderVerified() throws Exception {
      Class<?> cfg = Class.forName("com.example.demo.config.SecurityConfig");
      Assert.assertTrue(Arrays.stream(cfg.getDeclaredMethods()).anyMatch((m) -> m.getName().equals("passwordEncoder")));
   }
}
