using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json;

namespace Contracts
{
    public class Response
    {
        public bool Success { get; set; }
        public JsonElement? Data { get; set; }

        public string? ErrorCode { get; set; }
        public string? ErrorMessage { get; set; }


        public Response() { }
    }
}
