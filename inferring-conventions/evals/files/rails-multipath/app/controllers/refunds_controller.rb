class RefundsController < ApplicationController
  def create
    authorize Refund
    render json: IssueRefundService.call(**params.require(:refund).permit(:amount, :invoice_id).to_h.symbolize_keys), status: :created
  end
end
