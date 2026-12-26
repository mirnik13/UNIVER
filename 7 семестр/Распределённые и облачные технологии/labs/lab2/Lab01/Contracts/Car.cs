using System;
using System.Collections.Generic;
using System.Text;

namespace Contracts
{
    public class Car
    {
        private int id;
        private string model;
        private string licensePlate;
        private string color;
        private int year;

        private static int counter = 0;

        public Car(string model, string licensePlate, string color, int year)
        {
            this.id = counter++;
            this.model = model;
            this.licensePlate = licensePlate;
            this.color = color;
            this.year = year;
        }

        public int Id { get { return id; } }
        public string Model { get { return model; } }
        public string LicensePlate { get { return licensePlate; } }
        public string Color { get { return color; } }
        public int Year { get { return year; } }
    }
}
