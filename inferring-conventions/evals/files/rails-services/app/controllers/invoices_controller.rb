class InvoicesController < ApplicationController
  def create
    authorize Invoice
    render json: CreateInvoiceService.call(**invoice_params), status: :created
  end

  private

  def invoice_params = params.require(:invoice).permit(:amount, :customer_id).to_h.symbolize_keys
end
