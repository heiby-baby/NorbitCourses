using System.Collections.Generic;

namespace NorbitCoursesApi.Entities
{
    public class Lesson
    {
        public int Id { get; set; }
        public int LessonNumber { get; set; }
        public string LessonName { get; set; } = null!;
        public string? Content { get; set; }
        public int CourseId { get; set; }
    }
} 