using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;

namespace DuolinkERP.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Microsoft.AspNetCore.Authorization.Authorize(AuthenticationSchemes = Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme)]
    public abstract class BaseController : ControllerBase
    {
        protected string CompanyId
        {
            get
            {
                // Extract CompanyId from JWT claims
                var claim = User.Claims.FirstOrDefault(c => c.Type == "CompanyId");
                
                if (claim == null || string.IsNullOrEmpty(claim.Value))
                {
                    throw new UnauthorizedAccessException("Missing or invalid 'CompanyId' in JWT token.");
                }

                return claim.Value;
            }
        }
    }
}
