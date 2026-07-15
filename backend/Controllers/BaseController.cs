using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;

namespace DuolinkERP.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public abstract class BaseController : ControllerBase
    {
        protected string CompanyId
        {
            get
            {
                // In Phase 3, this will be extracted from the authenticated user's JWT claims.
                // For Phase 1, we read it from a custom HTTP header to allow immediate frontend integration.
                var header = Request.Headers["x-company-id"].FirstOrDefault();
                
                if (string.IsNullOrEmpty(header))
                {
                    throw new UnauthorizedAccessException("Missing or invalid 'x-company-id' header.");
                }

                return header;
            }
        }
    }
}
