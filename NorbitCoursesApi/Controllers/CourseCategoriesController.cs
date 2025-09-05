using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CourseCategoriesController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public CourseCategoriesController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CourseCategoryEntity>>> GetCategories()
        {
            return await _context.CourseCategories.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CourseCategoryEntity>> GetCategory(int id)
        {
            var category = await _context.CourseCategories.FindAsync(id);
            if (category == null) return NotFound();
            return category;
        }

        [HttpPost]
        public async Task<ActionResult<CourseCategoryEntity>> CreateCategory(CourseCategoryEntity category)
        {
            _context.CourseCategories.Add(category);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetCategory), new { id = category.Id }, category);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, CourseCategoryEntity category)
        {
            if (id != category.Id) return BadRequest();
            _context.Entry(category).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.CourseCategories.Any(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.CourseCategories.FindAsync(id);
            if (category == null) return NotFound();
            _context.CourseCategories.Remove(category);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 