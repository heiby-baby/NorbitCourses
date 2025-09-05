using System.Collections.Generic;

namespace NorbitCoursesApi.Entities
{
    public class Test
    {
        public int Id { get; set; }
        public int LessonId { get; set; }
        public int MaxScore { get; set; }
        public string Content { get; set; } = null!;
        public string TestName { get; set; } = null!;

    }
} 