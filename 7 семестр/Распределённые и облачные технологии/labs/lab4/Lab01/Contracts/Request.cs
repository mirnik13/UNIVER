using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json;

namespace Contracts
{
    public class Request
    {
        public string Operation { get; set; } = string.Empty;
        public JsonElement Data { get; set; }
    }
}
