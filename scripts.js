
document.getElementById("vehicleForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const vehicleNo = document.getElementById("vehicle_no").value;
    const driverName = document.getElementById("driver_name").value;
    const employeeName = document.getElementById("employee_name").value;
    const startDate = document.getElementById("start_date").value;
    const endDate = document.getElementById("end_date").value;

    const vehicleData = {
        vehicle_no: vehicleNo,
        driver_name: driverName,
        employee_name: employeeName,
        start_date: startDate,
        end_date: endDate
    };

    console.log(vehicleData);

    alert("Vehicle details captured successfully!");

});
