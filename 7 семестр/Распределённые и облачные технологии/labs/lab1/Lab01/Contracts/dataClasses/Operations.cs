using System;
using System.Collections.Generic;
using System.Text;

namespace Contracts.dataClasses
{
    public static class Operations
    {
        public const string SearchCar = "SearchCar";
        public const string CreateRental = "CreateRental";
        public const string CancelRental = "CancelRental";
        public const string ReturnCar = "ReturnCar";
    }

    public class SearchCar
    {
        public string model { get; set; } = String.Empty;
    }

    public class CreateRental
    {
        public string customerName { get; set; } = String.Empty;
        public string carModel { get; set; } = String.Empty;
        public DateTime? fromDate { get; set; } = null;
        public DateTime? toDate { get; set; } = null;
    }

    public class CancelRental
    {
        public int rentalId { get; set; }
    }

    public class ReturnCar
    {
        public int rentalId { get; set; }
    }
}
