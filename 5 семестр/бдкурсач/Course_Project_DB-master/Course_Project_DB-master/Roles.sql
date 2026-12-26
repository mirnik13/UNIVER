CREATE user admin_user WITH LOGIN PASSWORD '1111';
CREATE user regular_user WITH LOGIN PASSWORD '1111';
CREATE user trainer_user WITH LOGIN PASSWORD '1111';

CREATE ROLE admin_role;
CREATE ROLE user_role;
CREATE ROLE trainer_role;

-- -- Удаление пользователей
-- DROP USER IF EXISTS admin_user;
-- DROP USER IF EXISTS regular_user;
-- DROP USER IF EXISTS trainer_user;

-- -- Удаление ролей
-- DROP ROLE IF EXISTS admin_role;
-- DROP ROLE IF EXISTS user_role;
-- DROP ROLE IF EXISTS trainer_role;

---------------- Привилегии для админа -------------------
GRANT ALL PRIVILEGES ON DATABASE Fitness_club TO admin_role;
GRANT ALL PRIVILEGES ON TABLESPACE Fit_tablespace TO admin_role;
GRANT ALL PRIVILEGES ON Centers, Users, Subscriptions, User_Subscriptions, Trainers, Templates, Trainings, Orders, Hub_Orders, Hub_Users, Hub_Trainings, Link_Order_User, Link_Order_Training, Satellite_Order_Status TO admin_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO admin_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO admin_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO admin_role;

REVOKE ALL ON FUNCTION view_users_for_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION view_users_for_admin() TO admin_role;
REVOKE ALL ON FUNCTION get_user_training_history FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_user_training_history TO admin_role;
REVOKE ALL ON FUNCTION Get_Training_Statistics FROM PUBLIC;
GRANT EXECUTE ON FUNCTION Get_Training_Statistics TO admin_role;
REVOKE ALL ON FUNCTION Get_Center_Training_Statistics FROM PUBLIC;
GRANT EXECUTE ON FUNCTION Get_Center_Training_Statistics TO admin_role;
REVOKE ALL ON FUNCTION Get_Center_Training_Percentage FROM PUBLIC;
GRANT EXECUTE ON FUNCTION Get_Center_Training_Percentage TO admin_role;

REVOKE ALL ON FUNCTION get_active_trainings_for_trainer FROM PUBLIC;
GRANT EXECUTE ON FUNCTION Get_Center_Training_Statistics TO admin_role;
REVOKE ALL ON FUNCTION get_users_for_training FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_users_for_training TO admin_role;
REVOKE ALL ON FUNCTION get_cancelled_users_for_training FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_cancelled_users_for_training TO admin_role;

select * from view_users_for_admin(); --- проверить с ролью

GRANT admin_role TO admin_user;

---------------- Привилегии для тренера -------------------
GRANT CONNECT ON DATABASE Fitness_club TO trainer_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE Templates, Trainings TO trainer_role;
-- revoke  UPDATE, INSERT ON TABLE Users from trainer_role;
GRANT SELECT, UPDATE, INSERT ON TABLE Users, Trainers TO trainer_role;
GRANT SELECT  ON TABLE Centers, Subscriptions,hub_orders, User_Subscriptions, hub_users, link_order_user, satellite_order_status, hub_trainings,link_order_training, Orders TO trainer_role;
GRANT UPDATE, INSERT ON TABLE hub_trainings, hub_orders, link_order_training, link_order_user,  hub_users, satellite_order_status, hub_trainings, orders TO trainer_role;

GRANT USAGE, SELECT, UPDATE ON SEQUENCE orders_ordersid_seq TO trainer_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE templates_templateid_seq TO trainer_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE trainings_trainingid_seq TO trainer_role;

GRANT SELECT ON All_Trainings TO trainer_role;
GRANT SELECT ON Trainer_Client_Registrations TO trainer_role;
GRANT SELECT ON Active_User_Trainings TO trainer_role;
GRANT SELECT ON User_Active_Subscriptions TO trainer_role;
GRANT SELECT ON Trainer_info TO trainer_role;

GRANT EXECUTE ON FUNCTION validate_required_fields TO trainer_role;
GRANT EXECUTE ON FUNCTION validate_name_fields TO trainer_role;
GRANT EXECUTE ON FUNCTION validate_email TO trainer_role;
GRANT EXECUTE ON FUNCTION validate_phone TO trainer_role;
GRANT EXECUTE ON FUNCTION validate_unique_username TO trainer_role;
GRANT EXECUTE ON FUNCTION validate_unique_email TO trainer_role;
GRANT EXECUTE ON FUNCTION validate_unique_phone TO trainer_role;
GRANT EXECUTE ON FUNCTION Check_Trainer_Training TO trainer_role;
GRANT EXECUTE ON FUNCTION can_user_register TO trainer_role;

GRANT EXECUTE ON FUNCTION get_all_trainings TO trainer_role;
GRANT EXECUTE ON FUNCTION get_active_trainings TO trainer_role;
GRANT EXECUTE ON FUNCTION get_training_by_id TO trainer_role;
GRANT EXECUTE ON FUNCTION get_trainings_by_template_name TO trainer_role;
GRANT EXECUTE ON FUNCTION get_trainings_by_date TO trainer_role;
GRANT EXECUTE ON FUNCTION get_sorted_trainings TO trainer_role;
GRANT EXECUTE ON FUNCTION get_all_subscriptions TO trainer_role;
GRANT EXECUTE ON FUNCTION get_subscriptions_by_duration TO trainer_role;
GRANT EXECUTE ON FUNCTION get_subscriptions_sorted_by_price TO trainer_role;
GRANT EXECUTE ON FUNCTION get_all_centers TO trainer_role;
GRANT EXECUTE ON FUNCTION get_centers_by_name TO trainer_role;
GRANT EXECUTE ON FUNCTION get_all_trainers TO trainer_role;
GRANT EXECUTE ON FUNCTION get_users_for_training TO trainer_role;
GRANT EXECUTE ON FUNCTION get_cancelled_users_for_training TO trainer_role;
GRANT EXECUTE ON FUNCTION get_active_trainings_for_trainer TO trainer_role;
GRANT EXECUTE ON FUNCTION Get_Active_User_Trainings TO trainer_role;

GRANT EXECUTE ON PROCEDURE Edit_trainer  TO trainer_role;
GRANT EXECUTE ON PROCEDURE add_template  TO trainer_role;
GRANT EXECUTE ON PROCEDURE add_training   TO trainer_role;
GRANT EXECUTE ON PROCEDURE add_template  TO trainer_role;
GRANT EXECUTE ON PROCEDURE Cancel_Training   TO trainer_role;
GRANT EXECUTE ON PROCEDURE Close_Training   TO trainer_role;
GRANT EXECUTE ON PROCEDURE Edit_Training_Room   TO trainer_role;
GRANT EXECUTE ON PROCEDURE Remove_Training    TO trainer_role;
GRANT EXECUTE ON PROCEDURE Register_User_For_Training   TO trainer_role;
GRANT EXECUTE ON PROCEDURE Cancel_Training_Registration    TO trainer_role;
GRANT EXECUTE ON PROCEDURE Order_Subscription    TO trainer_role;

GRANT trainer_role TO trainer_user;

---------------- Привилегии для пользователя -------------------
GRANT CONNECT ON DATABASE Fitness_club TO user_role;
GRANT SELECT, INSERT, UPDATE ON TABLE Orders, User_Subscriptions TO user_role;
-- revoke  UPDATE, INSERT ON TABLE Users from user_role;
GRANT SELECT, UPDATE, INSERT ON TABLE Users TO user_role;
GRANT SELECT ON TABLE Centers,Trainers, Trainings, Templates, Subscriptions,trainers, hub_orders, User_Subscriptions, hub_users, link_order_user, satellite_order_status, hub_trainings, link_order_training, Orders TO user_role;
GRANT UPDATE, INSERT ON TABLE hub_orders, link_order_training, link_order_user, hub_users, satellite_order_status, hub_trainings, orders TO user_role;

GRANT USAGE, SELECT, UPDATE ON SEQUENCE users_userid_seq TO user_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE orders_ordersid_seq TO user_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE templates_templateid_seq TO user_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE trainings_trainingid_seq TO user_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE user_subscriptions_usersubscriptionid_seq TO user_role;

GRANT SELECT ON All_Trainings TO trainer_role;
GRANT SELECT ON Trainer_Client_Registrations TO trainer_role;
GRANT SELECT ON Active_User_Trainings TO trainer_role;
GRANT SELECT ON User_Active_Subscriptions TO trainer_role;
GRANT SELECT ON Trainer_info TO trainer_role;

GRANT EXECUTE ON FUNCTION validate_required_fields TO user_role;
GRANT EXECUTE ON FUNCTION validate_name_fields TO user_role;
GRANT EXECUTE ON FUNCTION validate_email TO user_role;
GRANT EXECUTE ON FUNCTION validate_phone TO user_role;
GRANT EXECUTE ON FUNCTION validate_unique_username TO user_role;
GRANT EXECUTE ON FUNCTION validate_unique_email TO user_role;
GRANT EXECUTE ON FUNCTION validate_unique_phone TO user_role;
GRANT EXECUTE ON FUNCTION can_user_register TO user_role;

GRANT EXECUTE ON FUNCTION get_all_trainings TO user_role;
GRANT EXECUTE ON FUNCTION get_active_trainings TO user_role;
GRANT EXECUTE ON FUNCTION get_training_by_id TO user_role;
GRANT EXECUTE ON FUNCTION get_trainings_by_template_name TO user_role;
GRANT EXECUTE ON FUNCTION get_trainings_by_date TO user_role;
GRANT EXECUTE ON FUNCTION get_sorted_trainings TO user_role;
GRANT EXECUTE ON FUNCTION get_all_subscriptions TO user_role;
GRANT EXECUTE ON FUNCTION get_subscriptions_by_duration TO user_role;
GRANT EXECUTE ON FUNCTION get_subscriptions_sorted_by_price TO user_role;
GRANT EXECUTE ON FUNCTION get_all_centers TO user_role;
GRANT EXECUTE ON FUNCTION get_centers_by_name TO user_role;
GRANT EXECUTE ON FUNCTION get_all_trainers TO user_role;
GRANT EXECUTE ON FUNCTION Get_Active_User_Trainings TO user_role;

GRANT EXECUTE ON PROCEDURE Register_User_With_Hub TO user_role;
GRANT EXECUTE ON PROCEDURE Edit_user TO user_role;
GRANT EXECUTE ON PROCEDURE Register_User_For_Training TO user_role;
GRANT EXECUTE ON PROCEDURE Cancel_Training_Registration TO user_role;
GRANT EXECUTE ON PROCEDURE Order_Subscription TO user_role;

GRANT user_role TO regular_user;


drop user admin_user;
drop user regular_user;
drop user trainer_user;
drop role ROLE_ADMIN;
drop role ROLE_TRAINER;
drop role ROLE_USER;
