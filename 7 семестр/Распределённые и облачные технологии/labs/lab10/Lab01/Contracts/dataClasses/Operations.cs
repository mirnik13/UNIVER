using System;

namespace Contracts.dataClasses
{
    public static class Operations
    {
        public const string SearchCar = "SearchCar";
        public const string CreateRental = "CreateRental";
        public const string CancelRental = "CancelRental";
        public const string ReturnCar = "ReturnCar";
        public const string GetServerTime = "GetServerTime";        public const string GetServerInfo = "GetServerInfo";
        public const string KillPrimary = "KillPrimary";
        public const string RestorePrimary = "RestorePrimary";

        public const string BreakNotification = "BreakNotification";

        // --- НОВЫЕ КОМАНДЫ ДЛЯ ЛР 7 ---
        public const string ChangeRentalStatus = "ChangeRentalStatus";
        public const string FailNode = "FailNode";
        public const string RestoreNode = "RestoreNode";
    }

    public class SearchCar { public string model { get; set; } = String.Empty; }

    public class CreateRental
    {
        public string customerName { get; set; } = String.Empty;
        public string carModel { get; set; } = String.Empty;
        public DateTime? fromDate { get; set; } = null;
        public DateTime? toDate { get; set; } = null;

        public bool SimulateError { get; set; } = false;
    }
    public class ChangeRentalStatusReq
    {
        public int RentalId { get; set; }
        public string NewStatus { get; set; } = string.Empty;
    }

    public class NodeControlReq
    {
        public int NodeId { get; set; }
    }
    public class CancelRental { public int rentalId { get; set; } }
    public class ReturnCar { public int rentalId { get; set; } }
}