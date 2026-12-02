const statusModal = document.getElementById('statusModal');

if (statusModal) {
	statusModal.addEventListener('show.bs.modal', (event) => {
		const trigger = event.relatedTarget;

		if (!trigger) return;

		document.getElementById('statusModalForm').action =
			trigger.dataset.statusAction;
		document.getElementById('statusModalId').value = trigger.dataset.statusId;
		document.getElementById('statusModalQuestion').textContent =
			trigger.dataset.statusQuestion;
	});
}
