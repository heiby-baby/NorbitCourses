
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(64) NOT NULL,
    registration_date TIMESTAMP DEFAULT NOW(),
    is_admin BOOLEAN DEFAULT FALSE
);


CREATE TABLE teachers (
    teacher_id INT PRIMARY KEY REFERENCES users(id),
    photo_path VARCHAR(512),
    degree VARCHAR(100),
    bio TEXT
);

-- TEXT используем вместо VARCHAR хуже для индексации
CREATE TABLE courses(
    id SERIAL PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    course_description TEXT,
    duration INTERVAL NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    teacher_id INT REFERENCES teachers(teacher_id) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE reviews(
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    course_id INT NOT NULL REFERENCES courses(id),
    review_text TEXT,
    rating INT CHECK (rating BETWEEN 1 AND 5) NOT NULL,
    create_date TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE TABLE course_categories(
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL
);

CREATE TABLE course_category(
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES course_categories(id),
    course_id INT NOT NULL REFERENCES courses(id) 
);

CREATE TYPE orders_statuses AS enum(
    'SUCCESS',
    'CANCELLED',
    'WAITING'
);

CREATE TABLE orders(
    id SERIAL PRIMARY KEY,
    order_date TIMESTAMP DEFAULT NOW() NOT NULL,
    order_status orders_statuses NOT NULL,
    user_id INT NOT NULL REFERENCES users(id)
);

CREATE TABLE ORDERS_ITEMS(
    id SERIAL PRIMARY KEY,
    course_id INT NOT NULL REFERENCES courses(id),
    orders_id INT NOT NULL REFERENCES orders(id),
    price_at_the_time_of_buy DECIMAL(10, 2) 
);  

CREATE TABLE lessons(
    id SERIAL PRIMARY KEY,
    lesson_number INT NOT NULL,
    lesson_name VARCHAR(100) NOT NULL,
    content VARCHAR(255),
    course_id INT NOT NULL REFERENCES courses(id)
);
--1 урок 1 тест
CREATE TABLE tests(
    id SERIAL PRIMARY KEY,
    lesson_id INT NOT NULL REFERENCES lessons(id),
    max_score INT NOT NULL CHECK (max_score > 0),
    content VARCHAR(100) NOT NULL,
    test_name VARCHAR(100) NOT NULL
);

CREATE TABLE tests_results(
    id SERIAL PRIMARY KEY,
    score INT NOT NULL CHECK (score >= 0),
    finished_date TIMESTAMP DEFAULT NOW() NOT NULL,
    test_id INT NOT NULL REFERENCES tests(id),
    user_id INT NOT NULL REFERENCES users(id)
);

CREATE TYPE learning_statuses as enum(
    'STARTED',
    'FINISHED'
);

CREATE TABLE learning_progress(
    id SERIAL PRIMARY KEY,
    learning_status learning_statuses NOT NULL,
    last_update_date TIMESTAMP DEFAULT NOW() NOT NULL,
    user_id INT NOT NULL REFERENCES users(id),
    lesson_id INT NOT NULL REFERENCES lessons(id)
);