class ReportsController < ApplicationController
  def index
    head :forbidden and return unless current_user.admin?
    render json: Invoice.order(created_at: :desc).limit(50)
  end
end
