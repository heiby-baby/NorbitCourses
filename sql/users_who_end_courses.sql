-- Пользователи, завершившие курсы:
-- Список пользователей, завершивших все купленные курсы (все уроки + тесты)

WITH 
-- Получаем общее количество уроков для каждого курса
course_lessons_count AS (
    SELECT 
        c.id AS course_id,
        COUNT(l.id) AS total_lessons
    FROM courses c
    JOIN lessons l ON c.id = l.course_id
    GROUP BY c.id
),
-- Получаем количество завершенных уроков для каждого пользователя и курса
user_finished_lessons AS (
    SELECT 
        lp.user_id,
        l.course_id,
        COUNT(lp.lesson_id) AS finished_lessons_count
    FROM learning_progress lp
    JOIN lessons l ON lp.lesson_id = l.id
    WHERE lp.learning_status = 'FINISHED'
    GROUP BY lp.user_id, l.course_id
),
-- Получаем общее количество тестов для каждого курса
course_tests_count AS (
    SELECT 
        c.id AS course_id,
        COUNT(t.id) AS total_tests
    FROM courses c
    JOIN lessons l ON c.id = l.course_id
    JOIN tests t ON l.id = t.lesson_id
    GROUP BY c.id
),
-- Получаем количество пройденных тестов для каждого пользователя и курса
user_passed_tests AS (
    SELECT 
        tr.user_id,
        l.course_id,
        COUNT(tr.test_id) AS passed_tests_count
    FROM tests_results tr
    JOIN tests t ON tr.test_id = t.id
    JOIN lessons l ON t.lesson_id = l.id
    WHERE tr.score >= t.max_score * 0.5  -- Оценка >= 50% от максимальной
    GROUP BY tr.user_id, l.course_id
)

-- Основной запрос: находим пользователей, завершивших курсы
SELECT 
    u.id AS user_id,
    u.name AS user_name,
    c.id AS course_id,
    c.course_name
FROM users u
JOIN user_finished_lessons ufl ON u.id = ufl.user_id
JOIN course_lessons_count clc ON ufl.course_id = clc.course_id
JOIN user_passed_tests upt ON u.id = upt.user_id AND ufl.course_id = upt.course_id
JOIN course_tests_count ctc ON upt.course_id = ctc.course_id
JOIN courses c ON ufl.course_id = c.id
-- Условие завершения курса:
WHERE ufl.finished_lessons_count = clc.total_lessons  -- Все уроки завершены
AND upt.passed_tests_count = ctc.total_tests  -- Все тесты пройдены
ORDER BY u.name, c.course_name;