class InvoicePolicy < ApplicationPolicy
  def create? = user.accountant?
end
