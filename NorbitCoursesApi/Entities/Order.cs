using System;
using System.Collections.Generic;

namespace NorbitCoursesApi.Entities
{
/*
0 - SUCCESS
1 - CANCELLED
2 - WAITING
*/
    public class Order
    {
        public int Id { get; set; }
        public DateTime OrderDate { get; set; }
        public int OrderStatus { get; set; }
        public int UserId { get; set; }
    }
} 