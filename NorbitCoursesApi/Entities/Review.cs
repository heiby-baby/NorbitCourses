using System;

namespace NorbitCoursesApi.Entities
{
    public class Review
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int CourseId { get; set; }
        public string? ReviewText { get; set; }
        public int Rating { get; set; }
        public DateTime CreateDate { get; set; }
    }
} 