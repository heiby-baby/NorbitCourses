namespace NorbitCoursesApi.Entities
{
    public class OrdersItem
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public int OrdersId { get; set; }
        public decimal? PriceAtTheTimeOfBuy { get; set; }
    }
} 