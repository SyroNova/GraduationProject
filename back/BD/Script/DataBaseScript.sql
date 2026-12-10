CREATE DATABASE  IF NOT EXISTS `thesis` /*!40100 DEFAULT CHARACTER SET utf8mb3 */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `thesis`;
-- MySQL dump 10.13  Distrib 8.0.36, for Win64 (x86_64)
--
-- Host: localhost    Database: thesis
-- ------------------------------------------------------
-- Server version	8.0.36

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `academic_experience`
--

DROP TABLE IF EXISTS `academic_experience`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `academic_experience` (
  `idAcademicExperience` int NOT NULL AUTO_INCREMENT,
  `idResume` int NOT NULL,
  `degree` varchar(45) NOT NULL,
  `institution` varchar(45) NOT NULL,
  `dateStart` date NOT NULL,
  `dateEnd` date DEFAULT NULL,
  `description` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`idAcademicExperience`),
  KEY `fk_academic_experience_resume1_idx` (`idResume`),
  CONSTRAINT `fk_academic_experience_resume1` FOREIGN KEY (`idResume`) REFERENCES `resume` (`idResume`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `audit`
--

DROP TABLE IF EXISTS `audit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit` (
  `idAudit` int NOT NULL AUTO_INCREMENT,
  `actorId` int DEFAULT NULL,
  `actorType` enum('USER','COMPANY','ADMIN','SYSTEM') NOT NULL,
  `action` varchar(15) NOT NULL,
  `entityType` varchar(50) NOT NULL,
  `entityId` int NOT NULL,
  `oldValue` json DEFAULT NULL,
  `newValue` json DEFAULT NULL,
  `ipAddress` varchar(45) NOT NULL,
  `userAgent` varchar(255) NOT NULL,
  PRIMARY KEY (`idAudit`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb3 COMMENT='Finish the enum of actorType';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `idComment` int NOT NULL AUTO_INCREMENT,
  `idOffer` int NOT NULL,
  `idUser` int DEFAULT NULL,
  `idCompany` int DEFAULT NULL,
  `idParentComment` int DEFAULT NULL,
  `content` varchar(45) NOT NULL,
  `createdAt` datetime NOT NULL DEFAULT (utc_timestamp()),
  `isDeleted` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`idComment`),
  KEY `fk_Comments_Offers1_idx` (`idOffer`),
  KEY `fk_Comments_User1_idx` (`idUser`),
  KEY `fk_comments_company1_idx` (`idCompany`),
  CONSTRAINT `fk_comments_company1` FOREIGN KEY (`idCompany`) REFERENCES `company` (`idCompany`) ON DELETE CASCADE,
  CONSTRAINT `fk_Comments_Offers1` FOREIGN KEY (`idOffer`) REFERENCES `offers` (`idOffer`) ON DELETE CASCADE,
  CONSTRAINT `fk_Comments_User1` FOREIGN KEY (`idUser`) REFERENCES `user` (`idUser`) ON DELETE CASCADE,
  CONSTRAINT `check_id` CHECK ((((`idUser` is not null) and (`idCompany` is null)) or ((`idUser` is null) and (`idCompany` is not null))))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `company`
--

DROP TABLE IF EXISTS `company`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company` (
  `idCompany` int NOT NULL,
  `NIT` varchar(45) NOT NULL,
  `name` varchar(50) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `location` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `role` int NOT NULL,
  PRIMARY KEY (`idCompany`),
  UNIQUE KEY `NIT_UNIQUE` (`NIT`),
  KEY `fk_company_role_idx` (`role`),
  CONSTRAINT `fk_company_role` FOREIGN KEY (`role`) REFERENCES `role` (`idRole`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `documents`
--

DROP TABLE IF EXISTS `documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `documents` (
  `idDocument` int NOT NULL AUTO_INCREMENT,
  `file` mediumblob NOT NULL,
  `fileName` varchar(255) NOT NULL,
  `mimeType` varchar(100) NOT NULL,
  `fileSize` int unsigned NOT NULL,
  `createdAt` datetime NOT NULL DEFAULT (utc_timestamp()),
  PRIMARY KEY (`idDocument`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `idNotification` int NOT NULL AUTO_INCREMENT,
  `recipientId` int NOT NULL,
  `recipientType` enum('USER','COMPANY') NOT NULL,
  `type` enum('COMMENT_REPORTED','COMMENT_REPLY','OFFER_COMMENT','OFFER_REPORTED','COMPANY_REPORTED') NOT NULL,
  `referenceId` int NOT NULL,
  `referenceType` enum('USER','COMPANY','OFFER','COMMENT') NOT NULL,
  `message` varchar(255) NOT NULL,
  `isRead` tinyint(1) DEFAULT '0',
  `createdAt` datetime DEFAULT (utc_timestamp()),
  `readAt` datetime DEFAULT NULL,
  PRIMARY KEY (`idNotification`),
  KEY `idx_recipient` (`recipientId`,`recipientType`,`isRead`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `occupations`
--

DROP TABLE IF EXISTS `occupations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `occupations` (
  `idOccupation` char(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`idOccupation`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `offers`
--

DROP TABLE IF EXISTS `offers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `offers` (
  `idOffer` int NOT NULL AUTO_INCREMENT,
  `idCompany` int NOT NULL,
  `title` varchar(100) NOT NULL,
  `salaryMin` int NOT NULL,
  `salaryMax` int DEFAULT NULL,
  `description` text NOT NULL,
  `location` varchar(255) NOT NULL,
  `contractType` enum('MEDIO_TIEMPO','TIEMPO_COMPLETO','POR_HORAS','TEMPORAL') NOT NULL,
  `expireDate` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL DEFAULT (utc_timestamp()),
  PRIMARY KEY (`idOffer`),
  KEY `fk_Offers_Company1_idx` (`idCompany`),
  CONSTRAINT `fk_Offers_Company1` FOREIGN KEY (`idCompany`) REFERENCES `company` (`idCompany`),
  CONSTRAINT `chk_salary_range` CHECK ((`salaryMin` <= `salaryMax`))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `Offers_AFTER_INSERT` AFTER INSERT ON `offers` FOR EACH ROW BEGIN
INSERT INTO Audit(
    actorId,
    actorType,

    action,

    entityType,
    entityId,

    oldValue,
    newValue,

    ipAddress,
    userAgent
)
VALUES(
    @audit_actor_id,
    IFNULL(
        @audit_actor_type,
        'SYSTEM'
    ),

    'INSERT',

    'OFFER',
    NEW.idOffer,

    NULL,

    JSON_OBJECT(
        'title', NEW.title,
        'salaryMin', NEW.salaryMin,
        'location', NEW.location,
        'description', NEW.description
    ),

    IFNULL(
        @audit_ip,
        'UNKNOWN'
    ),

    IFNULL(
        @audit_user_agent,
        'UNKNOWN'
    )
);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `Offers_AFTER_UPDATE` AFTER UPDATE ON `offers` FOR EACH ROW BEGIN
INSERT INTO Audit(
    actorId,
    actorType,

    action,

    entityType,
    entityId,

    oldValue,
    newValue,

    ipAddress,
    userAgent
)
VALUES(
    @audit_actor_id,
    IFNULL(
        @audit_actor_type,
        'SYSTEM'
    ),

    'UPDATE',

    'OFFER',
    NEW.idOffer,

    JSON_OBJECT(
        'title', OLD.title,
        'salaryMin', OLD.salaryMin,
        'location', OLD.location,
        'description', OLD.description
    ),

    JSON_OBJECT(
        'title', NEW.title,
        'salaryMin', NEW.salaryMin,
        'location', NEW.location,
        'description', NEW.description
    ),

    IFNULL(
        @audit_ip,
        'UNKNOWN'
    ),

    IFNULL(
        @audit_user_agent,
        'UNKNOWN'
    )
);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `Offers_AFTER_DELETE` AFTER DELETE ON `offers` FOR EACH ROW BEGIN
INSERT INTO Audit(
    actorId,
    actorType,

    action,

    entityType,
    entityId,

    oldValue,
    newValue,

    ipAddress,
    userAgent
)
VALUES(
    @audit_actor_id,
    IFNULL(
        @audit_actor_type,
        'SYSTEM'
    ),

    'DELETE',

    'OFFER',
    OLD.idOffer,

    JSON_OBJECT(
        'title', OLD.title,
        'salaryMin', OLD.salaryMin,
        'location', OLD.location,
        'description', OLD.description
    ),

    NULL,

    IFNULL(
        @audit_ip,
        'UNKNOWN'
    ),

    IFNULL(
        @audit_user_agent,
        'UNKNOWN'
    )
);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `offers_documents`
--

DROP TABLE IF EXISTS `offers_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `offers_documents` (
  `idOffer` int NOT NULL,
  `idDocument` int NOT NULL,
  PRIMARY KEY (`idOffer`,`idDocument`),
  KEY `fk_Offers_has_Documents_Documents1_idx` (`idDocument`),
  KEY `fk_Offers_has_Documents_Offers1_idx` (`idOffer`),
  CONSTRAINT `fk_Offers_has_Documents_Documents1` FOREIGN KEY (`idDocument`) REFERENCES `documents` (`idDocument`) ON DELETE CASCADE,
  CONSTRAINT `fk_Offers_has_Documents_Offers1` FOREIGN KEY (`idOffer`) REFERENCES `offers` (`idOffer`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `professional_profile`
--

DROP TABLE IF EXISTS `professional_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `professional_profile` (
  `idProfessionalProfile` int NOT NULL AUTO_INCREMENT,
  `idResume` int NOT NULL,
  `title` varchar(45) NOT NULL,
  `resume` varchar(45) NOT NULL,
  PRIMARY KEY (`idProfessionalProfile`),
  KEY `fk_Professional_profile_Resume1_idx` (`idResume`),
  CONSTRAINT `fk_Professional_profile_Resume1` FOREIGN KEY (`idResume`) REFERENCES `resume` (`idResume`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `idReport` int NOT NULL AUTO_INCREMENT,
  `reporterType` enum('USER','COMPANY') NOT NULL,
  `reporterId` int NOT NULL,
  `targetType` enum('USER','COMPANY','OFFER','COMMENT') NOT NULL,
  `targetId` int NOT NULL,
  `reason` mediumtext NOT NULL,
  `status` enum('PENDING','REVIWED','RESOLVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `createdAt` datetime NOT NULL DEFAULT (utc_timestamp()),
  `priority` enum('LOW','MEDIUM','HIGH') NOT NULL DEFAULT 'LOW',
  PRIMARY KEY (`idReport`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `resume`
--

DROP TABLE IF EXISTS `resume`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resume` (
  `idResume` int NOT NULL AUTO_INCREMENT,
  `idUser` int NOT NULL,
  PRIMARY KEY (`idResume`),
  UNIQUE KEY `user_iduser_UNIQUE` (`idUser`),
  KEY `fk_resume_user1_idx` (`idUser`),
  CONSTRAINT `fk_resume_user1` FOREIGN KEY (`idUser`) REFERENCES `user` (`idUser`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `resume_documents`
--

DROP TABLE IF EXISTS `resume_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resume_documents` (
  `idResume` int NOT NULL,
  `idDocument` int NOT NULL,
  PRIMARY KEY (`idResume`,`idDocument`),
  KEY `fk_Resume_has_Documents_Documents1_idx` (`idDocument`),
  KEY `fk_Resume_has_Documents_Resume1_idx` (`idResume`),
  CONSTRAINT `fk_Resume_has_Documents_Documents1` FOREIGN KEY (`idDocument`) REFERENCES `documents` (`idDocument`) ON DELETE CASCADE,
  CONSTRAINT `fk_Resume_has_Documents_Resume1` FOREIGN KEY (`idResume`) REFERENCES `resume` (`idResume`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `resume_skill`
--

DROP TABLE IF EXISTS `resume_skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resume_skill` (
  `idResume` int NOT NULL,
  `idSkill` char(36) NOT NULL,
  `level` enum('principiante','intermedio','avanzado') NOT NULL,
  PRIMARY KEY (`idResume`,`idSkill`),
  KEY `fk_Resume_has_Skills_Skills1_idx` (`idSkill`),
  KEY `fk_Resume_has_Skills_Resume1_idx` (`idResume`),
  CONSTRAINT `fk_Resume_has_Skills_Resume1` FOREIGN KEY (`idResume`) REFERENCES `resume` (`idResume`),
  CONSTRAINT `fk_Resume_has_Skills_Skills1` FOREIGN KEY (`idSkill`) REFERENCES `skills` (`idSkill`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `role`
--

DROP TABLE IF EXISTS `role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role` (
  `idRole` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) NOT NULL,
  PRIMARY KEY (`idRole`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `session`
--

DROP TABLE IF EXISTS `session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `session` (
  `idSession` int NOT NULL AUTO_INCREMENT,
  `id` int NOT NULL,
  `refreshToken` varchar(500) NOT NULL,
  `createdAt` datetime NOT NULL DEFAULT (utc_timestamp()),
  `expiresAt` datetime NOT NULL,
  `role` varchar(45) NOT NULL,
  `idResume` int DEFAULT NULL,
  PRIMARY KEY (`idSession`),
  KEY `idResume_idx` (`idResume`),
  CONSTRAINT `idResume` FOREIGN KEY (`idResume`) REFERENCES `resume` (`idResume`)
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `skills`
--

DROP TABLE IF EXISTS `skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skills` (
  `idSkill` char(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `type` enum('skill/competence','knowledge') DEFAULT NULL,
  PRIMARY KEY (`idSkill`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `skills_occupations`
--

DROP TABLE IF EXISTS `skills_occupations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skills_occupations` (
  `idSkill` char(36) NOT NULL,
  `idOccupation` char(36) NOT NULL,
  `relationType` enum('essential','optional','na') DEFAULT NULL,
  PRIMARY KEY (`idSkill`,`idOccupation`),
  KEY `fk_Skills_has_Occupations_Occupations1_idx` (`idOccupation`),
  KEY `fk_Skills_has_Occupations_Skills1_idx` (`idSkill`),
  CONSTRAINT `fk_Skills_has_Occupations_Occupations1` FOREIGN KEY (`idOccupation`) REFERENCES `occupations` (`idOccupation`),
  CONSTRAINT `fk_Skills_has_Occupations_Skills1` FOREIGN KEY (`idSkill`) REFERENCES `skills` (`idSkill`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sms_codes`
--

DROP TABLE IF EXISTS `sms_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_codes` (
  `idSms` int NOT NULL AUTO_INCREMENT,
  `phone` varchar(45) NOT NULL,
  `code` varchar(10) NOT NULL,
  `expiresAt` datetime NOT NULL,
  `attempts` int NOT NULL DEFAULT '0',
  `createdAt` datetime NOT NULL DEFAULT (utc_timestamp()),
  PRIMARY KEY (`idSms`),
  UNIQUE KEY `phone_UNIQUE` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `idUser` int NOT NULL AUTO_INCREMENT,
  `email` varchar(45) DEFAULT NULL,
  `name` varchar(45) NOT NULL,
  `document` varchar(45) NOT NULL,
  `documentType` enum('CC','TI','CE') NOT NULL COMMENT 'Enum contiene los tipos de cedula',
  `passwordHash` varchar(255) NOT NULL,
  `phone` varchar(45) NOT NULL,
  `birthDate` date DEFAULT NULL,
  `actualCity` varchar(45) DEFAULT NULL,
  `gender` varchar(45) DEFAULT 'NA',
  `idRole` int NOT NULL,
  `isVerified` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`idUser`),
  UNIQUE KEY `iduser_UNIQUE` (`idUser`),
  UNIQUE KEY `document_UNIQUE` (`document`),
  UNIQUE KEY `phone_UNIQUE` (`phone`),
  UNIQUE KEY `email_UNIQUE` (`email`),
  KEY `fk_user_role_idx` (`idRole`),
  CONSTRAINT `fk_user_role` FOREIGN KEY (`idRole`) REFERENCES `role` (`idRole`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_user_insert` AFTER INSERT ON `user` FOR EACH ROW BEGIN
	INSERT INTO Audit(
    actorId,
    actorType,

    action,

    entityType,
    entityId,

    oldValue,
    newValue,

    ipAddress,
    userAgent
)
VALUES(

    @audit_actor_id,

    IFNULL(
        @audit_actor_type,
        'SYSTEM'
    ),

    'INSERT',

    'USER',

    NEW.idUser,

    NULL,

    JSON_OBJECT(
        'document', NEW.document,
        'name', NEW.name,
        'phone', NEW.phone
    ),

    IFNULL(
        @audit_ip,
        'UNKNOWN'
    ),

    IFNULL(
        @audit_user_agent,
        'UNKNOWN'
    )
);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_user_update` AFTER UPDATE ON `user` FOR EACH ROW BEGIN
INSERT INTO Audit(
    actorId,
    actorType,

    action,

    entityType,
    entityId,

    oldValue,
    newValue,

    ipAddress,
    userAgent
)
VALUES(
    @audit_actor_id,
    IFNULL(
        @audit_actor_type,
        'SYSTEM'
    ),

    'UPDATE',

    'USER',
    NEW.idUser,

    JSON_OBJECT(
        'document', OLD.document,
        'name', OLD.name,
        'phone', OLD.phone
    ),

    JSON_OBJECT(
        'document', NEW.document,
        'name', NEW.name,
        'phone', NEW.phone
    ),

    IFNULL(
        @audit_ip,
        'UNKNOWN'
    ),

    IFNULL(
        @audit_user_agent,
        'UNKNOWN'
    )
);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_user_delete` AFTER DELETE ON `user` FOR EACH ROW BEGIN
INSERT INTO Audit(
    actorId,
    actorType,

    action,

    entityType,
    entityId,

    oldValue,
    newValue,

    ipAddress,
    userAgent
)
VALUES(
    @audit_actor_id,
    IFNULL(
        @audit_actor_type,
        'SYSTEM'
    ),

    'DELETE',

    'USER',
    OLD.idUser,

    JSON_OBJECT(
        'document', OLD.document,
        'name', OLD.name,
        'phone', OLD.phone
    ),

    NULL,

    IFNULL(
        @audit_ip,
        'UNKNOWN'
    ),

    IFNULL(
        @audit_user_agent,
        'UNKNOWN'
    )
);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `user_fav_offers`
--

DROP TABLE IF EXISTS `user_fav_offers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_fav_offers` (
  `idUser` int NOT NULL,
  `idOffer` int NOT NULL,
  PRIMARY KEY (`idUser`,`idOffer`),
  KEY `fk_user_has_ofertas_ofertas1_idx` (`idOffer`),
  KEY `fk_user_has_ofertas_user1_idx` (`idUser`),
  CONSTRAINT `fk_user_has_ofertas_ofertas1` FOREIGN KEY (`idOffer`) REFERENCES `offers` (`idOffer`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_has_ofertas_user1` FOREIGN KEY (`idUser`) REFERENCES `user` (`idUser`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_profile_images`
--

DROP TABLE IF EXISTS `user_profile_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profile_images` (
  `idUser` int NOT NULL,
  `imageData` longblob NOT NULL,
  `mimeType` varchar(50) NOT NULL,
  PRIMARY KEY (`idUser`),
  CONSTRAINT `fk_profile_image_user` FOREIGN KEY (`idUser`) REFERENCES `user` (`idUser`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `work_experience`
--

DROP TABLE IF EXISTS `work_experience`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `work_experience` (
  `idWorkExperience` int NOT NULL AUTO_INCREMENT,
  `idResume` int NOT NULL,
  `position` varchar(255) NOT NULL,
  `dateStart` date NOT NULL,
  `dateEnd` date DEFAULT NULL,
  `company` varchar(45) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`idWorkExperience`),
  KEY `fk_work_experience_resume1_idx` (`idResume`),
  CONSTRAINT `fk_work_experience_resume1` FOREIGN KEY (`idResume`) REFERENCES `resume` (`idResume`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping routines for database 'thesis'
--
/*!50003 DROP PROCEDURE IF EXISTS `sp_filter_candidates` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_filter_candidates`(
    IN p_location VARCHAR(255),
    IN p_skills TEXT,
    IN p_limit INT,
    IN p_offset INT
)
BEGIN
    -- 1. Main paginated result set
    SELECT DISTINCT
        u.*,
        COUNT(DISTINCT rd.idSkill) AS matchingSkills
    FROM user u
    INNER JOIN resume r ON u.idUser = r.idUser
    INNER JOIN resume_skill rs ON rs.idResume = r.idResume
    WHERE (p_location IS NULL OR p_location = '' OR u.actualCity LIKE CONCAT('%', p_location, '%'))
      AND (p_skills IS NULL OR p_skills = '' OR FIND_IN_SET(rs.idSkill, p_skills) > 0)
	GROUP BY u.idUser
    ORDER BY matchingSkills DESC
    LIMIT p_limit OFFSET p_offset;

    -- 2. Total count for pagination metadata
    SELECT COUNT(DISTINCT u.idUser) AS total
    FROM user u
    INNER JOIN resume r ON u.idUser = r.idUser
    INNER JOIN resume_skill rs ON rs.idResume = r.idResume
    WHERE (p_location IS NULL OR p_location = '' OR u.actualCity LIKE CONCAT('%', p_location, '%'))
      AND (p_skills IS NULL OR p_skills = '' OR FIND_IN_SET(rs.idSkill, p_skills) > 0);
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_filter_offers` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_filter_offers`(
    IN p_idUser INT,
    IN p_search VARCHAR(255),
    IN p_location VARCHAR(255),
    IN p_contractType VARCHAR(255),
    IN p_salaryMin INT,
    IN p_salaryMax INT,
    IN p_skills VARCHAR(255),
    IN p_limit INT,
    IN p_offset INT
)
BEGIN
    -- 1. Main paginated result set
    SELECT 
        o.*,
        c.name AS companyName, 
        c.location AS companyLocation,
        (ufo.idUser IS NOT NULL) AS isFavorite
    FROM offers o
    INNER JOIN company c ON o.idCompany = c.idCompany
    LEFT JOIN user_fav_offers ufo ON ufo.idOffer = o.idOffer AND ufo.idUser = p_idUser
    WHERE (p_search IS NULL OR p_search = '' OR o.title LIKE CONCAT('%', p_search, '%') OR o.description LIKE CONCAT('%', p_search, '%') OR c.name LIKE CONCAT('%', p_search, '%') OR o.location LIKE CONCAT('%', p_search, '%'))
      AND (p_location IS NULL OR p_location = '' OR o.location LIKE CONCAT('%', p_location, '%') OR c.location LIKE CONCAT('%', p_location, '%'))
      AND (p_contractType IS NULL OR p_contractType = '' OR FIND_IN_SET(o.contractType, p_contractType) > 0)
      AND (p_salaryMin IS NULL OR o.salaryMax >= p_salaryMin OR (o.salaryMax IS NULL AND o.salaryMin >= p_salaryMin))
      AND (p_salaryMax IS NULL OR o.salaryMin <= p_salaryMax)
      AND (p_skills IS NULL OR p_skills = '' OR o.title LIKE CONCAT('%', p_skills, '%') OR o.description LIKE CONCAT('%', p_skills, '%'))
    ORDER BY o.createdAt DESC
    LIMIT p_limit OFFSET p_offset;

    -- 2. Total count for pagination metadata
    SELECT COUNT(*) AS total
    FROM offers o
    INNER JOIN company c ON o.idCompany = c.idCompany
    WHERE (p_search IS NULL OR p_search = '' OR o.title LIKE CONCAT('%', p_search, '%') OR o.description LIKE CONCAT('%', p_search, '%') OR c.name LIKE CONCAT('%', p_search, '%') OR o.location LIKE CONCAT('%', p_search, '%'))
      AND (p_location IS NULL OR p_location = '' OR o.location LIKE CONCAT('%', p_location, '%') OR c.location LIKE CONCAT('%', p_location, '%'))
      AND (p_contractType IS NULL OR p_contractType = '' OR FIND_IN_SET(o.contractType, p_contractType) > 0)
      AND (p_salaryMin IS NULL OR o.salaryMax >= p_salaryMin OR (o.salaryMax IS NULL AND o.salaryMin >= p_salaryMin))
      AND (p_salaryMax IS NULL OR o.salaryMin <= p_salaryMax)
      AND (p_skills IS NULL OR p_skills = '' OR o.title LIKE CONCAT('%', p_skills, '%') OR o.description LIKE CONCAT('%', p_skills, '%'));
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 16:21:54
