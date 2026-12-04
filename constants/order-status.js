export const ORDER_STATUS = Object.freeze({
	PENDING: 'Pending',
	IN_PROGRESS: 'InProgress',
	COMPLETED: 'Completed',
});

export const ORDER_STATUS_VALUES = Object.values(ORDER_STATUS);

export const ORDER_STATUS_LABELS = Object.freeze({
	[ORDER_STATUS.PENDING]: 'Pending',
	[ORDER_STATUS.IN_PROGRESS]: 'In progress',
	[ORDER_STATUS.COMPLETED]: 'Completed',
});

export const ORDER_STATUS_BADGES = Object.freeze({
	[ORDER_STATUS.PENDING]: 'warning',
	[ORDER_STATUS.IN_PROGRESS]: 'primary',
	[ORDER_STATUS.COMPLETED]: 'success',
});
