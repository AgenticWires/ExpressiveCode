class RefundPolicy < ApplicationPolicy
  def create? = user.accountant?
end
