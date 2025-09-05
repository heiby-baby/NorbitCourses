using System;
using System.Collections.Generic;

namespace NorbitCoursesApi.Entities
{
    public class User
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;
        public DateTime RegistrationDate { get; set; }
        public bool IsAdmin { get; set; }
    }
} 