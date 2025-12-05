export const RESERVATIONS = [
  {
    reservation_id: "RV1001",
    user_id: "ID1001",
    book_id: "BK1002",
    copy_id: "CB1002",
    start_date: "2025-11-01",
    return_date: null,        // <- still borrowed
  },
  {
    reservation_id: "RV1002",
    user_id: "ID1002",
    book_id: "BK1002",
    copy_id: "CB1003",
    start_date: "2025-11-02",
    return_date: null,        // <- still borrowed
  },
  // any past finished loans can have return_date filled
];