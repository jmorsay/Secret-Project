generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  PROFESSIONAL
  RECRUITER
  EMPLOYER
  ADMIN
}

enum AccountStatus {
  ACTIVE
  SUSPENDED
  DELETED
}

enum VerificationProvider {
  MOCK
  PERSONA
  VERIFF
  ONFIDO
}

enum VerificationStatus {
  PENDING
  VERIFIED
  REJECTED
}

enum CompanyVerificationStatus {
  UNVERIFIED
  PENDING
  VERIFIED
  REJECTED
}

enum ConnectionStatus {
  PENDING
  ACCEPTED
  REJECTED
  BLOCKED
}

enum PostVisibility {
  PUBLIC
  CONNECTIONS
  PRIVATE
}

enum FileKind {
  PROFILE_PHOTO
  RESUME
  COMPANY_LOGO
}

enum JobType {
  FULL_TIME
  PART_TIME
  CONTRACT
  INTERNSHIP
  TEMPORARY
}

enum WorkplaceType {
  ONSITE
  HYBRID
  REMOTE
}

enum ApplicationStatus {
  SUBMITTED
  REVIEWING
  INTERVIEW
  OFFER
  REJECTED
  WITHDRAWN
}

enum ReportStatus {
  OPEN
  REVIEWED
  DISMISSED
  ACTIONED
}

model User {
  id                String        @id @default(cuid())
  name              String?
  email             String        @unique
  emailVerified     DateTime?
  image             String?
  passwordHash      String?
  role              Role          @default(PROFESSIONAL)
  accountStatus     AccountStatus @default(ACTIVE)
  twoFactorSecret   String?
  twoFactorEnabled  Boolean       @default(false)
  lastLoginAt       DateTime?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  accounts          Account[]
  sessions          Session[]
  profile           Profile?
  identity          IdentityVerification?
  skills            UserSkill[]
  education         Education[]
  experience        WorkExperience[]
  files             FileAsset[]
  followers         Follow[]      @relation("following")
  following         Follow[]      @relation("follower")
  sentConnections   Connection[]  @relation("connectionRequester")
  receivedConnections Connection[] @relation("connectionRecipient")
  posts             Post[]
  comments          Comment[]
  postLikes         PostLike[]
  postShares        PostShare[]
  threadMemberships MessageThreadMember[]
  messages          Message[]
  companyMemberships CompanyMember[]
  jobApplications   JobApplication[]
  savedJobs         SavedJob[]
  reportsFiled      ContentReport[] @relation("reporter")
  reportsResolved   ContentReport[] @relation("resolver")
  auditActions      AuditLog[]    @relation("auditActor")
  auditSubjects     AuditLog[]    @relation("auditSubject")

  @@index([role])
  @@index([accountStatus])
}

model Account {
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([provider, providerAccountId])
}

model Session {
  sessionToken String   @unique
  userId       String
  expires      DateTime
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String
  expires    DateTime

  @@id([identifier, token])
}

model Profile {
  id                            String   @id @default(cuid())
  userId                        String   @unique
  headline                      String?
  bio                           String?
  country                       String?
  city                          String?
  profilePhotoUrl               String?
  citizenshipDeclarations       String?
  resumeFileId                  String?
  workAuthorization             String?
  workAuthorizationSelfDeclared Boolean  @default(true)
  publicAt                      DateTime?
  createdAt                     DateTime @default(now())
  updatedAt                     DateTime @updatedAt

  user       User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  resumeFile FileAsset? @relation("resumeFile", fields: [resumeFileId], references: [id], onDelete: SetNull)

  @@index([country])
  @@index([publicAt])
}

model IdentityVerification {
  id                    String               @id @default(cuid())
  userId                String               @unique
  provider              VerificationProvider
  providerReference     String?              @unique
  status                VerificationStatus   @default(PENDING)
  citizenshipCountry    String?
  citizenshipVerified   Boolean              @default(false)
  documentDeletedAt     DateTime?
  documentsRetained     Boolean              @default(false)
  rejectionReason       String?
  submittedAt           DateTime             @default(now())
  reviewedAt            DateTime?
  dataMinimizedAt       DateTime?
  createdAt             DateTime             @default(now())
  updatedAt             DateTime             @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([status])
  @@index([citizenshipCountry])
}

model Skill {
  id        String      @id @default(cuid())
  name      String      @unique
  users     UserSkill[]
  jobs      JobSkill[]
  createdAt DateTime    @default(now())
}

model UserSkill {
  userId  String
  skillId String

  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  skill Skill @relation(fields: [skillId], references: [id], onDelete: Cascade)

  @@id([userId, skillId])
}

model Education {
  id          String    @id @default(cuid())
  userId      String
  school      String
  degree      String?
  field       String?
  startDate   DateTime?
  endDate     DateTime?
  description String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model WorkExperience {
  id          String    @id @default(cuid())
  userId      String
  company     String
  title       String
  location    String?
  startDate   DateTime?
  endDate     DateTime?
  current     Boolean   @default(false)
  description String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model FileAsset {
  id           String   @id @default(cuid())
  ownerId      String
  kind         FileKind
  key          String   @unique
  originalName String
  contentType  String
  sizeBytes    Int
  checksum     String
  deletedAt    DateTime?
  createdAt    DateTime @default(now())

  owner          User      @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  usedAsResumeBy Profile[] @relation("resumeFile")

  @@index([ownerId, kind])
}

model Follow {
  followerId  String
  followingId String
  createdAt   DateTime @default(now())

  follower  User @relation("follower", fields: [followerId], references: [id], onDelete: Cascade)
  following User @relation("following", fields: [followingId], references: [id], onDelete: Cascade)

  @@id([followerId, followingId])
}

model Connection {
  id          String           @id @default(cuid())
  requesterId String
  recipientId String
  status      ConnectionStatus @default(PENDING)
  respondedAt DateTime?
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt

  requester User @relation("connectionRequester", fields: [requesterId], references: [id], onDelete: Cascade)
  recipient User @relation("connectionRecipient", fields: [recipientId], references: [id], onDelete: Cascade)

  @@unique([requesterId, recipientId])
  @@index([recipientId, status])
}

model Post {
  id         String         @id @default(cuid())
  authorId   String
  body       String
  visibility PostVisibility @default(PUBLIC)
  createdAt  DateTime       @default(now())
  updatedAt  DateTime       @updatedAt

  author   User        @relation(fields: [authorId], references: [id], onDelete: Cascade)
  comments Comment[]
  likes    PostLike[]
  shares   PostShare[]
  reports  ContentReport[]

  @@index([authorId, createdAt])
}

model Comment {
  id        String   @id @default(cuid())
  postId    String
  authorId  String
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  post    Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  author  User @relation(fields: [authorId], references: [id], onDelete: Cascade)
  reports ContentReport[]
}

model PostLike {
  postId    String
  userId    String
  createdAt DateTime @default(now())

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([postId, userId])
}

model PostShare {
  id        String   @id @default(cuid())
  postId    String
  userId    String
  note      String?
  createdAt DateTime @default(now())

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model MessageThread {
  id        String   @id @default(cuid())
  title     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  members  MessageThreadMember[]
  messages Message[]
}

model MessageThreadMember {
  threadId String
  userId   String
  joinedAt DateTime @default(now())
  readAt   DateTime?

  thread MessageThread @relation(fields: [threadId], references: [id], onDelete: Cascade)
  user   User          @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([threadId, userId])
}

model Message {
  id        String   @id @default(cuid())
  threadId  String
  senderId  String
  body      String
  createdAt DateTime @default(now())

  thread MessageThread @relation(fields: [threadId], references: [id], onDelete: Cascade)
  sender User          @relation(fields: [senderId], references: [id], onDelete: Cascade)
}

model Company {
  id                 String                    @id @default(cuid())
  name               String
  slug               String                    @unique
  website            String?
  description        String?
  headquartersCountry String?
  logoUrl            String?
  verificationStatus CompanyVerificationStatus @default(UNVERIFIED)
  verifiedAt         DateTime?
  createdAt          DateTime                  @default(now())
  updatedAt          DateTime                  @updatedAt

  members  CompanyMember[]
  jobs     Job[]
  reports  ContentReport[]

  @@index([name])
  @@index([verificationStatus])
}

model CompanyMember {
  companyId String
  userId    String
  role      Role     @default(EMPLOYER)
  createdAt DateTime @default(now())

  company Company @relation(fields: [companyId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([companyId, userId])
}

model Job {
  id                  String        @id @default(cuid())
  companyId           String
  postedById          String
  title               String
  description         String
  country             String?
  city                String?
  jobType             JobType       @default(FULL_TIME)
  workplaceType       WorkplaceType @default(HYBRID)
  visaSponsorship     Boolean       @default(false)
  workAuthorizationNote String?
  salaryMin           Int?
  salaryMax           Int?
  publishedAt         DateTime?
  closedAt            DateTime?
  createdAt           DateTime      @default(now())
  updatedAt           DateTime      @updatedAt

  company      Company          @relation(fields: [companyId], references: [id], onDelete: Cascade)
  skills       JobSkill[]
  applications JobApplication[]
  savedBy      SavedJob[]

  @@index([title])
  @@index([country])
  @@index([publishedAt])
}

model JobSkill {
  jobId   String
  skillId String

  job   Job   @relation(fields: [jobId], references: [id], onDelete: Cascade)
  skill Skill @relation(fields: [skillId], references: [id], onDelete: Cascade)

  @@id([jobId, skillId])
}

model JobApplication {
  id          String            @id @default(cuid())
  jobId       String
  applicantId String
  coverLetter String?
  resumeFileId String?
  status      ApplicationStatus @default(SUBMITTED)
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt

  job       Job  @relation(fields: [jobId], references: [id], onDelete: Cascade)
  applicant User @relation(fields: [applicantId], references: [id], onDelete: Cascade)

  @@unique([jobId, applicantId])
  @@index([status])
}

model SavedJob {
  jobId     String
  userId    String
  createdAt DateTime @default(now())

  job  Job  @relation(fields: [jobId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([jobId, userId])
}

model ContentReport {
  id          String       @id @default(cuid())
  reporterId  String
  resolverId  String?
  postId      String?
  commentId   String?
  companyId   String?
  reason      String
  status      ReportStatus @default(OPEN)
  resolution  String?
  createdAt   DateTime     @default(now())
  resolvedAt  DateTime?

  reporter User     @relation("reporter", fields: [reporterId], references: [id], onDelete: Cascade)
  resolver User?    @relation("resolver", fields: [resolverId], references: [id], onDelete: SetNull)
  post     Post?    @relation(fields: [postId], references: [id], onDelete: Cascade)
  comment  Comment? @relation(fields: [commentId], references: [id], onDelete: Cascade)
  company  Company? @relation(fields: [companyId], references: [id], onDelete: Cascade)

  @@index([status])
}

model AuditLog {
  id            String   @id @default(cuid())
  actorId       String?
  subjectUserId String?
  companyId     String?
  action        String
  entityType    String
  entityId      String?
  ipAddress     String?
  userAgent     String?
  metadata      Json?
  createdAt     DateTime @default(now())

  actor       User? @relation("auditActor", fields: [actorId], references: [id], onDelete: SetNull)
  subjectUser User? @relation("auditSubject", fields: [subjectUserId], references: [id], onDelete: SetNull)

  @@index([action])
  @@index([subjectUserId])
  @@index([createdAt])
}
