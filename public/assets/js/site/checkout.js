const checkoutForm = document.getElementById('checkoutForm');
const orderButton = document.getElementById('orderButton');
const addressRadios = document.querySelectorAll('input[name="addressId"]');

const updateOrderButton = () => {
	if (!orderButton) return;

	orderButton.disabled = !Array.from(addressRadios).some(
		(radio) => radio.checked,
	);
};

addressRadios.forEach((radio) => {
	radio.addEventListener('change', updateOrderButton);
});

updateOrderButton();

if (checkoutForm) {
	checkoutForm.addEventListener('submit', () => {
		if (orderButton) orderButton.disabled = true;
	});
}
