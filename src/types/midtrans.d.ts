declare global {
    interface Window {
        MidtransNew3ds?: {
            getCardToken: (
                cardData: {
                    card_number: string;
                    card_exp_month: string;
                    card_exp_year: string;
                    card_cvv: string;
                },
                options: {
                    onSuccess: (response: { token_id: string; status_code: string }) => void;
                    onFailure: (response: { status_message: string; status_code: string }) => void;
                }
            ) => void;
        };
    }
}

export { };
