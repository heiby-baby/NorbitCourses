using System.ComponentModel.DataAnnotations.Schema;

namespace NorbitCoursesApi.Entities
{
    public class Teacher
    {
        [ForeignKey("User")]
        public int TeacherId { get; set; }
        public string? PhotoPath { get; set; }
        public string? Degree { get; set; }
        public string? Bio { get; set; }
    }
} 