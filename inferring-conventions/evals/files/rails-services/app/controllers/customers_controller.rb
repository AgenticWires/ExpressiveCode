class CustomersController < ApplicationController
  def create
    head :forbidden and return unless current_user.admin?
    render json: RegisterCustomerService.call(**params.require(:customer).permit(:email, :name).to_h.symbolize_keys), status: :created
  end
end
