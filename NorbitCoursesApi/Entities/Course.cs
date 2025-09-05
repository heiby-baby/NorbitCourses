using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace NorbitCoursesApi.Entities
{
    public class Course
    {
        public int Id { get; set; }
        public string CourseName { get; set; } = null!;
        public string? CourseDescription { get; set; }
        public TimeSpan Duration { get; set; }
        public decimal Price { get; set; }
        public int TeacherId { get; set; }
        public bool IsActive { get; set; }
    }
} 