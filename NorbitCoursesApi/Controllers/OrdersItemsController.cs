using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersItemsController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public OrdersItemsController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrdersItem>>> GetOrdersItems()
        {
            return await _context.OrdersItems.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<OrdersItem>> GetOrdersItem(int id)
        {
            var item = await _context.OrdersItems.FirstOrDefaultAsync(oi => oi.Id == id);
            if (item == null) return NotFound();
            return item;
        }

        [HttpPost]
        public async Task<ActionResult<OrdersItem>> CreateOrdersItem(OrdersItem item)
        {
            _context.OrdersItems.Add(item);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetOrdersItem), new { id = item.Id }, item);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOrdersItem(int id, OrdersItem item)
        {
            if (id != item.Id) return BadRequest();
            _context.Entry(item).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.OrdersItems.Any(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrdersItem(int id)
        {
            var item = await _context.OrdersItems.FindAsync(id);
            if (item == null) return NotFound();
            _context.OrdersItems.Remove(item);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 