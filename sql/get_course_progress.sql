CREATE OR REPLACE FUNCTION get_course_progress(user_id INT, course_id INT)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    total_lessons INT;
    completed_lessons INT;
    progress_percent DECIMAL(5,2);
BEGIN
    -- Получаем общее количество уроков в курсе
    SELECT COUNT(*) INTO total_lessons
    FROM lessons
    WHERE lessons.course_id = $2;
    
    -- Получаем количество завершенных уроков пользователем
    SELECT COUNT(*) INTO completed_lessons
    FROM learning_progress
    WHERE learning_progress.user_id = $1
    AND learning_progress.learning_status = 'FINISHED'
    AND learning_progress.lesson_id IN (
        SELECT id FROM lessons WHERE lessons.course_id = $2
    );
    
    -- Вычисляем процент завершения
    IF total_lessons > 0 THEN
        progress_percent := (completed_lessons::DECIMAL / total_lessons::DECIMAL) * 100;
    ELSE
        progress_percent := 0;
    END IF;
    
    RETURN progress_percent;
END;
$$ LANGUAGE plpgsql;