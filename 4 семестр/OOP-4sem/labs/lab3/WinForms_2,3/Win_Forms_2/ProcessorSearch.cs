using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace WinForms
{
    public class ProcessorSearch
    {
        private List<Processor> processors = new List<Processor>();

        public ProcessorSearch(List<Processor> processors) { this.processors = processors; }

        public IEnumerable<Processor> Search(string query)
        {
            Regex regex = new Regex(query, RegexOptions.Compiled | RegexOptions.IgnoreCase);
            return processors.Where(processor => regex.IsMatch(processor.ToString()));
        }

    }
}
