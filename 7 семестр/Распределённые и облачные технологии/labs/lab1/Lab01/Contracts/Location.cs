using System;
using System.Collections.Generic;
using System.Text;

namespace Contracts
{
    public class Location
    {
        private int id;
        private string name;
        private string address;

        private static int counter = 0;

        public Location(string name, string address)
        {
            this.id = counter++;
            this.name = name;
            this.address = address;
        }

        public int Id { get { return id; } }
        public string Name { get { return name; } }
        public string Address { get { return address; } }
    }
}
