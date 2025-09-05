-- Отчет о продажах за месяц:
-- Сумма продаж, количество проданных курсов, топ-3 популярных курса

-- SELECT * FROM orders
-- WHERE order_date BETWEEN :start_date::date AND :end_date::date
-- ORDER BY order_date;

WITH sales_data AS (
    SELECT 
        i.course_id,
        COUNT(*) AS sales_count,
        SUM(i.price_at_the_time_of_buy) AS total_sales
    FROM orders AS o
    JOIN orders_items AS i ON o.id = i.orders_id
    WHERE o.order_date BETWEEN to_date(:start_date, 'DD.MM.YYYY') AND to_date(:end_date, 'DD.MM.YYYY')
      AND o.order_status = 'SUCCESS'
    GROUP BY i.course_id
)
-- плюсов не боимся, они только в выводе psql)) 
SELECT 
    SUM(total_sales) AS total_sales_amount,
    SUM(sales_count) AS total_courses_sold,
    (SELECT json_agg(top_courses)
     FROM (
         SELECT 
             c.course_name,
             sd.sales_count,
             sd.total_sales,
             sd.course_id
         FROM sales_data sd
         JOIN courses c ON sd.course_id = c.id
         ORDER BY sd.sales_count DESC
         LIMIT 3
     ) top_courses) AS top_popular_courses
FROM sales_data;