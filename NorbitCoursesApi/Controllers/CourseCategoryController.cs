using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NorbitCoursesApi.Data;
using NorbitCoursesApi.Entities;

namespace NorbitCoursesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CourseCategoryController : ControllerBase
    {
        private readonly NorbitCoursesDbContext _context;
        public CourseCategoryController(NorbitCoursesDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CourseCategory>>> GetCourseCategories()
        {
            return await _context.CourseCategory.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CourseCategory>> GetCourseCategory(int id)
        {
            var cc = await _context.CourseCategory.FirstOrDefaultAsync(c => c.Id == id);
            if (cc == null) return NotFound();
            return cc;
        }

        [HttpPost]
        public async Task<ActionResult<CourseCategory>> CreateCourseCategory(CourseCategory cc)
        {
            _context.CourseCategory.Add(cc);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetCourseCategory), new { id = cc.Id }, cc);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCourseCategory(int id, CourseCategory cc)
        {
            if (id != cc.Id) return BadRequest();
            _context.Entry(cc).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.CourseCategory.Any(e => e.Id == id))
                    return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCourseCategory(int id)
        {
            var cc = await _context.CourseCategory.FindAsync(id);
            if (cc == null) return NotFound();
            _context.CourseCategory.Remove(cc);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
} 