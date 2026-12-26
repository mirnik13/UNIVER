using System;
using System.Collections.Generic;
using System.Text;

namespace Contracts
{
    public class Customer
    {
        private int id;
        private string name;
        private string driverLicense;
        private DateTime registerDate;

        private static int counter = 0;

        public Customer(string name, string driverLicense, DateTime registerDate)
        {
            this.id = counter++;
            this.name = name;
            this.driverLicense = driverLicense;
            this.registerDate = registerDate;
        }

        public Customer(string name, string driverLicense)
        {
            this.id = counter++;
            this.name = name;
            this.driverLicense = driverLicense;
            this.registerDate = DateTime.Now;
        }

        public int Id { get { return id; } }
        public string Name { get { return name; } }
        public string DriverLicense { get { return driverLicense; } }
        public DateTime RegisterDate { get { return registerDate.Date; } }
    }
}
