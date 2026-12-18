# Hayah — Entity-Relationship Diagram

GitHub renders the diagram below automatically. All tables live in the `public` schema of PostgreSQL (Supabase).
`auth.users` is Supabase's built-in login table; `profiles`, `user_roles`, `doctors`, `nurses` and `patients` link to it through `user_id`.

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFILES : "has"
    AUTH_USERS ||--o{ USER_ROLES : "granted"
    AUTH_USERS ||--o| DOCTORS : "may be"
    AUTH_USERS ||--o| NURSES : "may be"
    AUTH_USERS ||--o| PATIENTS : "may be"
    DOCTORS ||--o{ DOCTOR_SCHEDULES : "works"
    DOCTORS ||--o{ PATIENTS : "treats"
    DOCTORS ||--o{ APPOINTMENTS : "attends"
    PATIENTS ||--o{ APPOINTMENTS : "books"
    PATIENTS ||--o{ BILLS : "owes"
    PATIENTS ||--o{ NURSE_TASKS : "needs"
    PATIENTS ||--o{ PATIENT_FILES : "has"

    PROFILES {
        uuid id PK
        text full_name
        text phone
        timestamptz created_at
    }
    USER_ROLES {
        uuid id PK
        uuid user_id FK
        app_role role "admin, doctor, nurse, patient"
    }
    DOCTORS {
        uuid id PK
        uuid user_id FK
        text name
        text specialty
        int years
        int cases
        int deliveries
        int surgeries
        text phone
    }
    DOCTOR_SCHEDULES {
        uuid id PK
        uuid doctor_id FK
        text day
        time start_time
        time end_time
    }
    NURSES {
        uuid id PK
        uuid user_id FK
        text name
        text shift
        text ward
    }
    PATIENTS {
        uuid id PK
        uuid user_id FK
        uuid doctor_id FK
        text name
        int age
        text phone
        text blood_type
        text status
        int pregnancy_week
        text room
        text allergies
        text history
        date last_visit
        date next_visit
        text bp
        int pulse
        numeric temp
        numeric weight
    }
    APPOINTMENTS {
        uuid id PK
        uuid patient_id FK
        uuid doctor_id FK
        timestamptz starts_at
        text type
    }
    BILLS {
        uuid id PK
        uuid patient_id FK
        text service
        numeric price
        boolean paid
    }
    SERVICES {
        uuid id PK
        text name
        numeric price
    }
    NURSE_TASKS {
        uuid id PK
        uuid patient_id FK
        text task
        timestamptz due_at
        boolean done
    }
    PATIENT_FILES {
        uuid id PK
        uuid patient_id FK
        uuid uploaded_by
        text file_name
        text storage_path
        text mime_type
        bigint size_bytes
        text category "scan, lab, report"
    }
    CONTACT_MESSAGES {
        uuid id PK
        text name
        text email
        text phone
        text message
        boolean handled
    }
```

`services` is the price list (bills copy the service name and price at billing time). `contact_messages` stores visitor messages and has no foreign keys.
